using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using BlogApi.Data;
using BlogApi.Dtos;
using BlogApi.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BlogApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class RolesController : ControllerBase
    {
        private readonly BlogDbContext _db;

        public RolesController(BlogDbContext db)
        {
            _db = db;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<RoleDto>>> GetRoles()
        {
            var roles = await _db.Roles
                .OrderBy(r => r.Name)
                .Select(r => new RoleDto { Id = r.Id, Name = r.Name })
                .ToListAsync();

            return Ok(roles);
        }

        [HttpPost]
        public async Task<ActionResult<RoleDto>> CreateRole(CreateRoleRequest request)
        {
            if (await _db.Roles.AnyAsync(r => r.Name == request.Name))
                return Conflict("Role already exists.");

            var role = new Role { Name = request.Name };
            _db.Roles.Add(role);
            await _db.SaveChangesAsync();

            return Ok(new RoleDto { Id = role.Id, Name = role.Name });
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateRole(int id, UpdateRoleRequest request)
        {
            var role = await _db.Roles.FindAsync(id);
            if (role == null)
                return NotFound();

            if (await _db.Roles.AnyAsync(r => r.Name == request.Name && r.Id != id))
                return Conflict("Role name already exists.");

            role.Name = request.Name;
            await _db.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteRole(int id)
        {
            var role = await _db.Roles.FindAsync(id);
            if (role == null)
                return NotFound();

            _db.Roles.Remove(role);
            await _db.SaveChangesAsync();
            return NoContent();
        }
    }
}