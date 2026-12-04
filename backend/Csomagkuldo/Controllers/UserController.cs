using Csomagkuldo.Data;
using System.Security.Claims;
using Csomagkuldo.DTOs;
using Csomagkuldo.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Csomagkuldo.Controllers

{
    //figyelni, hogy melyik controllert milyen jogosultsággal lehet elérni
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class UserController : ControllerBase
    {
        private readonly AppDbContext _context;
        public UserController(AppDbContext context)
        {
            _context = context;
        }
        [Authorize(Roles = "Admin")]
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var users = await _context.Users.ToListAsync();
            return Ok(users);
        }
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            if (User.FindFirstValue("userId") != id.ToString() && !User.IsInRole("Admin"))
            {
                return Forbid();
            }

            var user = await _context.Users.AsNoTracking()
                .Where(u => u.Id == id)
                .Select(u => new UserProfileDTO
                {
                    FirstName = u.FirstName,
                    LastName = u.LastName,
                    Email = u.Email ?? string.Empty,
                    Address = u.Address,
                    PhoneNumber = u.PhoneNumber
                })
                .FirstOrDefaultAsync();
            if (user == null)
            {
                return NotFound($"Az {id} azonosítójú felhasználó nem található!");
            }
            return Ok(user);
        }


        //SAJÁT PROFIL MÓDOSÍTÁSA
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateProfileDTO dto)
        {
            if (User.FindFirstValue("userId") != id.ToString() && !User.IsInRole("Admin"))
            {
                return Forbid();
            }

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == id);
            if (user == null)
            {
                return NotFound($"A(z) {id} azonosítójú felhasználó nem található!");
            }

            user.FirstName = dto.FirstName;
            user.LastName = dto.LastName;
            user.Email = dto.Email;
            user.NormalizedEmail = dto.Email.ToUpper();
            user.PhoneNumber = dto.PhoneNumber;
            user.Address = dto.Address;

            if (!string.IsNullOrEmpty(dto.Password))
            {
                PasswordHasher<User> passhasher = new PasswordHasher<User>();
                user.PasswordHash = passhasher.HashPassword(user, dto.Password);
            }

            await _context.SaveChangesAsync();

            return Ok(new UserProfileDTO
            {
                Id = user.Id,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Email = user.Email,
                Address = user.Address,
                PhoneNumber = user.PhoneNumber,
                Role = user.Role
            });
        }

        //FIÓK TÖRLÉSE (SOFT DELETE)
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            if (User.FindFirstValue("userId") != id.ToString() && !User.IsInRole("Admin"))
            {
                return Forbid();
            }

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == id);
            if (user == null)
            {
                return NotFound($"A(z) {id} azonosítójú felhasználó nem található!");

            }
            user.IsActive = false;
            await _context.SaveChangesAsync();
            return Ok($"A(z) {id} azonosítójú felhasználó sikeresen törlésre került!");
        }


    }

}
