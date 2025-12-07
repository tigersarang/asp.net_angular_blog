using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace BlogApi.Models
{
    public class Post
    {
        public int Id { get; set; }

        public string Title { get; set; } = null!;
        public string Content { get; set; } = null!;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }

        // 작성자
        public int AuthorId { get; set; }
        public User Author { get; set; } = null!;

        // 카테고리
        public int CategoryId { get; set; }
        public Category Category { get; set; } = null!;
    }
}