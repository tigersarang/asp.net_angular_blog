using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace BlogApi.Dtos
{
    public class RoleDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = null!;
    }

    public class CreateRoleRequest
    {
        public string Name { get; set; } = null!;
    }

    public class UpdateRoleRequest
    {
        public string Name { get; set; } = null!;
    }
}