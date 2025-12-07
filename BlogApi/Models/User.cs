using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace BlogApi.Models
{
    public class User
    {
        public int Id { get; set; }

        public string UserName { get; set; } = null!;

        // 비밀번호는 평문 저장 금지
        public byte[] PasswordHash { get; set; } = null!;
        public byte[] PasswordSalt { get; set; } = null!;

        // 다대다 관계
        public ICollection<UserRole> UserRoles { get; set; } = new List<UserRole>();
        public ICollection<Post> Posts { get; set; } = new List<Post>();
    }
}