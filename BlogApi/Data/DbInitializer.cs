using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using BlogApi.Models;
using Microsoft.EntityFrameworkCore;

namespace BlogApi.Data
{
    public class DbInitializer
    {
            public static async Task InitializeAsync(BlogDbContext context)
    {
        // DB가 없다면 생성
        await context.Database.MigrateAsync();

        // 카테고리가 하나도 없으면 기본 카테고리 삽입
        if (!await context.Categories.AnyAsync())
        {
            var categories = new[]
            {
                new Category { Name = "C#" },
                new Category { Name = "Angular" },
                new Category { Name = "Vue" },
                new Category { Name = "React" },
                new Category { Name = "게임" }
            };

            context.Categories.AddRange(categories);
            await context.SaveChangesAsync();
        }

        // Role도 기본값 넣고 싶으면 여기에서 같이 처리 가능 (예: Admin, User 등)
        if (!await context.Roles.AnyAsync())
        {
            context.Roles.AddRange(
                new Role { Name = "Admin" },
                new Role { Name = "User" }
            );
            await context.SaveChangesAsync();
        }
    }
    }
}