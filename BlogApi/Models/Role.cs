using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace BlogApi.Models
{
    public class Role
    {
        public int Id { get; set; }
        public string Name { get; set; } = null!; // 예: "Admin", "Editor"

        public ICollection<UserRole> UserRoles { get; set; } = new List<UserRole>();
    }
}