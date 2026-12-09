namespace Backend.Domain.DTOs
{
    public class GenerateBioDTO
    {
        public List<string> Keywords { get; set; } = new();
        public string Tone { get; set; } = "playful"; 
        public string TargetField { get; set; } = "short";
        public string? ExtraContext { get; set; }
    }
}