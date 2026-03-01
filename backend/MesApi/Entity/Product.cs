public class Product
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public ProductType ProductType { get; set; }
    public string? Description { get; set; }
    public DateTime Created { get; set; }
    public ProductStatus Status { get; set; }
    public DateTime? ModifiedTime { get; set; }
    public string? LastUpdate { get; set; }

    public string? GetChangedFieldsValue(Product updatedProduct){
        List<string> changedFields = new List<string>();

        if (Name != updatedProduct.Name)
            changedFields.Add($"Name: {Name}");
        if (ProductType != updatedProduct.ProductType)
            changedFields.Add($"ProductType: {ProductType}");
        if (Description != updatedProduct.Description)
            changedFields.Add($"Description: {Description}");
        if (Status != updatedProduct.Status)
            changedFields.Add($"Status: {Status}");

        return changedFields.Count > 0 ? string.Join("\n", changedFields) : null;
    }
}