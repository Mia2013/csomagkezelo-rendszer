namespace Csomagkuldo.DTOs;

public class AdminCourierTaskDTO : CourierTaskDTO
{
    public int CourierId { get; set; }
    public string CourierName { get; set; } = string.Empty;
}
