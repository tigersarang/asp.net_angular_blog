using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using BlogApi.Data;
using BlogApi.Dtos;
using BlogApi.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BlogApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PostsController : ControllerBase
    {
        private readonly BlogDbContext _db;

        public PostsController(BlogDbContext db)
        {
            _db = db;
        }

        private int? GetCurrentUserId()
        {
            var sub = User.FindFirstValue(ClaimTypes.NameIdentifier)
                      ?? User.FindFirstValue(JwtRegisteredClaimNames.Sub);

            return int.TryParse(sub, out var id) ? id : null;
        }

        private bool IsAdmin()
        {
            return User.IsInRole("Admin");
        }

        [HttpGet("category/{categoryId}")]
        public async Task<ActionResult<IEnumerable<PostListItemDto>>> GetByCategory(int categoryId)
        {
            var exists = await _db.Categories.AnyAsync(c => c.Id == categoryId);
            if (!exists)
                return NotFound("Category not found.");

            var posts = await _db.Posts
                .Where(p => p.CategoryId == categoryId)
                .OrderByDescending(p => p.CreatedAt)
                .Include(p => p.Author)
                .Select(p => new PostListItemDto
                {
                    Id = p.Id,
                    Title = p.Title,
                    AuthorName = p.Author.UserName,
                    CreatedAt = p.CreatedAt
                })
                .ToListAsync();

            return Ok(posts);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<PostDetailDto>> GetDetail(int id)
        {
            var post = await _db.Posts
                .Include(p => p.Author)
                .Include(p => p.Category)
                .SingleOrDefaultAsync(p => p.Id == id);

            if (post == null)
                return NotFound();

            var userId = GetCurrentUserId();
            var canEdit = false;

            if (userId.HasValue)
            {
                if (userId.Value == post.AuthorId || IsAdmin())
                    canEdit = true;
            }

            var dto = new PostDetailDto
            {
                Id = post.Id,
                Title = post.Title,
                Content = post.Content,
                AuthorName = post.Author.UserName,
                CreatedAt = post.CreatedAt,
                UpdatedAt = post.UpdatedAt,
                CanEditOrDelete = canEdit,

                // 🔥 여기 채워줌
                CategoryId = post.CategoryId,
                CategoryName = post.Category.Name
            };
            return Ok(dto);
        }

        // 게시글 작성: 로그인 필수
        [HttpPost]
        [Authorize]
        public async Task<ActionResult<PostDetailDto>> Create(PostCreateUpdateRequest request)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
                return Unauthorized();

            var category = await _db.Categories.FindAsync(request.CategoryId);
            if (category == null)
                return BadRequest("Invalid category.");

            var post = new Post
            {
                Title = request.Title,
                Content = request.Content,
                CategoryId = request.CategoryId,
                AuthorId = userId.Value
            };

            _db.Posts.Add(post);
            await _db.SaveChangesAsync();

            var dto = new PostDetailDto
            {
                Id = post.Id,
                Title = post.Title,
                Content = post.Content,
                AuthorName = (await _db.Users.FindAsync(userId.Value))!.UserName,
                CreatedAt = post.CreatedAt,
                UpdatedAt = post.UpdatedAt,
                CanEditOrDelete = true,
                CategoryId = post.CategoryId,
                CategoryName = category.Name
            };

            return CreatedAtAction(nameof(GetDetail), new { id = post.Id }, dto);
        }

        // 수정: 작성자 또는 Admin
        [HttpPut("{id}")]
        [Authorize]
        public async Task<IActionResult> Update(int id, PostCreateUpdateRequest request)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
                return Unauthorized();

            var post = await _db.Posts.FindAsync(id);
            if (post == null)
                return NotFound();

            if (post.AuthorId != userId.Value && !IsAdmin())
                return Forbid();

            post.Title = request.Title;
            post.Content = request.Content;
            post.CategoryId = request.CategoryId;
            post.UpdatedAt = DateTime.UtcNow;

            await _db.SaveChangesAsync();

            return NoContent();
        }

        // 삭제: 작성자 또는 Admin
        [HttpDelete("{id}")]
        [Authorize]
        public async Task<IActionResult> Delete(int id)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
                return Unauthorized();

            var post = await _db.Posts.FindAsync(id);
            if (post == null)
                return NotFound();

            if (post.AuthorId != userId.Value && !IsAdmin())
                return Forbid();

            _db.Posts.Remove(post);
            await _db.SaveChangesAsync();

            return NoContent();
        }
    }
}