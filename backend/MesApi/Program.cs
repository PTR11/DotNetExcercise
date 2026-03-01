var builder = WebApplication.CreateBuilder(args);

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.SetIsOriginAllowed(origin => new Uri(origin).IsLoopback)
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});
builder.Services.AddDbContext<ApplicationDbContext>();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors();

app.MapGet("/api/products", (ApplicationDbContext context) =>
{
    return context.Products.ToList();
})
.WithName("GetProducts")
.WithOpenApi();

app.MapPost("/api/products", async (ApplicationDbContext context, Product product) =>
{
    context.Products.Add(product);
    await context.SaveChangesAsync();
    return Results.Created($"/api/products/{product.Id}", product);
})
.WithName("CreateProduct")
.WithOpenApi();

app.MapDelete("/api/products/{id}", async (ApplicationDbContext context, int id) =>
{
    var product = await context.Products.FindAsync(id);
    if (product is null)
        return Results.NotFound();

    context.Products.Remove(product);
    await context.SaveChangesAsync();
    return Results.NoContent();
})
.WithName("DeleteProduct")
.WithOpenApi();

app.MapPut("/api/products/{id}", async (ApplicationDbContext context, int id, Product updatedProduct) =>
{
    var product = await context.Products.FindAsync(id);
    
    if (product is null)
        return Results.NotFound();
    
    product.LastUpdate = product.GetChangedFieldsValue(updatedProduct);
    product.Name = updatedProduct.Name;
    product.ProductType = updatedProduct.ProductType;
    product.Description = updatedProduct.Description;
    product.Status = updatedProduct.Status;
    product.ModifiedTime = DateTime.Now;

    await context.SaveChangesAsync();
    return Results.Ok(product);
})
.WithName("UpdateProduct")
.WithOpenApi();

app.Run();
