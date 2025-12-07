using BlogApi.Data;
using BlogApi.Dtos;
using BlogApi.Models;
using BlogApi.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BlogApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly BlogDbContext _db;
        private readonly IPasswordHasher _passwordHasher;
        private readonly IJwtTokenService _jwt;

        public AuthController(
            BlogDbContext db,
            IPasswordHasher passwordHasher,
            IJwtTokenService jwt)
        {
            _db = db;
            _passwordHasher = passwordHasher;
            _jwt = jwt;
        }

        [HttpPost("register")]
        public async Task<ActionResult<AuthResponse>> Register(RegisterRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.UserName) ||
                string.IsNullOrWhiteSpace(request.Password))
            {
                return BadRequest("Username and password are required.");
            }

            if (await _db.Users.AnyAsync(u => u.UserName == request.UserName))
            {
                return Conflict("UserName already exists.");
            }

            _passwordHasher.CreatePasswordHash(request.Password, out var hash, out var salt);

            var user = new User
            {
                UserName = request.UserName,
                PasswordHash = hash,
                PasswordSalt = salt
            };

            _db.Users.Add(user);
            await _db.SaveChangesAsync();

            // 기본 User 역할 부여 (없으면 생성)
            var userRole = await _db.Roles.SingleOrDefaultAsync(r => r.Name == "User");
            if (userRole == null)
            {
                userRole = new Role { Name = "User" };
                _db.Roles.Add(userRole);
                await _db.SaveChangesAsync();
            }

            _db.UserRoles.Add(new UserRole
            {
                UserId = user.Id,
                RoleId = userRole.Id
            });
            await _db.SaveChangesAsync();

            var roles = await _db.UserRoles
                .Where(ur => ur.UserId == user.Id)
                .Select(ur => ur.Role.Name)
                .ToArrayAsync();

            var token = _jwt.GenerateToken(user, roles);

            return Ok(new AuthResponse
            {
                Token = token,
                UserName = user.UserName,
                Roles = roles
            });
        }

        [HttpPost("login")]
        public async Task<ActionResult<AuthResponse>> Login(LoginRequest request)
        {
            var user = await _db.Users
                .Include(u => u.UserRoles)
                .ThenInclude(ur => ur.Role)
                .SingleOrDefaultAsync(u => u.UserName == request.UserName);

            if (user == null)
                return Unauthorized("Invalid credentials.");

            if (!_passwordHasher.VerifyPassword(request.Password, user.PasswordHash, user.PasswordSalt))
                return Unauthorized("Invalid credentials.");

            var roles = user.UserRoles.Select(ur => ur.Role.Name).ToArray();
            var token = _jwt.GenerateToken(user, roles);

            return Ok(new AuthResponse
            {
                Token = token,
                UserName = user.UserName,
                Roles = roles
            });
        }
    }
}