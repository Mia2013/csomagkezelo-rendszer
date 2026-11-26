using Csomagkuldo.Enums;
using Microsoft.AspNetCore.Identity;

namespace Csomagkuldo.DTOs
{
    public class UserProfileDTO
    {
        public int Id { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string? PhoneNumber { get; set; }

        public UserRole Role { get; set; }
    }
}
