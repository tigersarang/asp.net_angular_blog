using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using BlogApi.Data;
using BlogApi.Dtos;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BlogApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UsersController : ControllerBase
    {
        private readonly BlogDbContext _db;

        public UsersController(BlogDbContext db)
        {
            _db = db;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<UserDto>>> GetUsers()
        {
            var users = await _db.Users
                .Include(u => u.UserRoles)
                .ThenInclude(ur => ur.Role)
                .Select(u => new UserDto
                {
                    Id = u.Id,
                    UserName = u.UserName,
                    Roles = u.UserRoles.Select(ur => ur.Role.Name).ToArray()
                })
                .ToListAsync();

            return Ok(users);
        }

        [HttpPost("assign-role")]
        public async Task<IActionResult> AssignRole(AssignRoleRequest request)
        {
            var user = await _db.Users.FindAsync(request.UserId);
            var role = await _db.Roles.FindAsync(request.RoleId);

            if (user == null || role == null)
                return BadRequest("Invalid user or role.");

            var exists = await _db.UserRoles.AnyAsync(ur =>
                ur.UserId == request.UserId && ur.RoleId == request.RoleId);

            if (!exists)
            {
                _db.UserRoles.Add(new Models.UserRole
                {
                    UserId = request.UserId,
                    RoleId = request.RoleId
                });

                await _db.SaveChangesAsync();
            }

            return NoContent();
        }

        [HttpPost("remove-role")]
        public async Task<IActionResult> RemoveRole(RemoveRoleRequest request)
        {
            var ur = await _db.UserRoles.SingleOrDefaultAsync(ur =>
                ur.UserId == request.UserId && ur.RoleId == request.RoleId);

            if (ur == null)
                return NotFound();

            _db.UserRoles.Remove(ur);
            await _db.SaveChangesAsync();

            return NoContent();
        }
    }
}