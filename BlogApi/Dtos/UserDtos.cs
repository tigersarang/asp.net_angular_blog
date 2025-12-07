using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace BlogApi.Dtos
{
    public class UserDto
    {
        public int Id { get; set; }
        public string UserName { get; set; } = null!;
        public string[] Roles { get; set; } = Array.Empty<string>();
    }

    public class AssignRoleRequest
    {
        public int UserId { get; set; }
        public int RoleId { get; set; }
    }

    public class RemoveRoleRequest
    {
        public int UserId { get; set; }
        public int RoleId { get; set; }
    }
}