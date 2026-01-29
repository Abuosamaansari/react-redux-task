import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import {
  fetchProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  fetchProductById,
  clearCurrentProduct,
  clearError,
} from "../features/products/productSlice";
import {
  Container,
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Chip,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Refresh as RefreshIcon,
} from "@mui/icons-material";

const CrudPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { products, loading, error, currentProduct } = useSelector(
    (state) => state.products
  );

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    discountPercentage: "",
    rating: "",
    stock: "",
    brand: "",
    category: "",
    thumbnail: "",
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogProduct, setDialogProduct] = useState(null);

  // Parse URL parameters
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const action = params.get("action");
    const id = params.get("id");

    if (action === "create") {
      handleCreate();
    } else if (action === "edit" && id) {
      handleEdit(id);
    }
  }, [location]);

  // Fetch products on mount
  useEffect(() => {
    dispatch(fetchProducts());
    return () => {
      dispatch(clearError());
      dispatch(clearCurrentProduct());
    };
  }, [dispatch]);

  // Update form when currentProduct changes
  useEffect(() => {
    if (currentProduct) {
      setFormData({
        title: currentProduct.title || "",
        description: currentProduct.description || "",
        price: currentProduct.price || "",
        discountPercentage: currentProduct.discountPercentage || "",
        rating: currentProduct.rating || "",
        stock: currentProduct.stock || "",
        brand: currentProduct.brand || "",
        category: currentProduct.category || "",
        thumbnail: currentProduct.thumbnail || "",
      });
      setIsEditing(true);
      setEditingId(currentProduct.id);
    }
  }, [currentProduct]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCreate = () => {
    setIsEditing(false);
    setEditingId(null);
    setFormData({
      title: "",
      description: "",
      price: "",
      discountPercentage: "",
      rating: "",
      stock: "",
      brand: "",
      category: "",
      thumbnail: "",
    });
    navigate("/crud");
  };

  const handleEdit = (id) => {
    dispatch(fetchProductById(id));
    navigate("/crud");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const productData = {
      ...formData,
      price: parseFloat(formData.price) || 0,
      discountPercentage: parseFloat(formData.discountPercentage) || 0,
      rating: parseFloat(formData.rating) || 0,
      stock: parseInt(formData.stock) || 0,
    };

    if (isEditing && editingId) {
      await dispatch(updateProduct({ id: editingId, productData }));
    } else {
      await dispatch(addProduct(productData));
    }

    // Reset form and refresh products
    handleCreate();
    dispatch(fetchProducts());
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      await dispatch(deleteProduct(id));
      dispatch(fetchProducts());
    }
  };

  const handleViewDetails = (product) => {
    setDialogProduct(product);
    setOpenDialog(true);
  };

  const categories = Array.from(new Set(products.map(p => p.category)));

  const stats = {
    totalProducts: products.length,
    totalValue: products.reduce((sum, p) => sum + (p.price * p.stock), 0),
    avgRating: products.reduce((sum, p) => sum + p.rating, 0) / products.length || 0,
    outOfStock: products.filter(p => p.stock === 0).length,
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          CRUD Operations
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Create, Read, Update, and Delete Products
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Stats Cards */}
        <Grid item xs={12}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Total Products
                  </Typography>
                  <Typography variant="h4">{stats.totalProducts}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Total Value
                  </Typography>
                  <Typography variant="h4">
                    ${stats.totalValue.toLocaleString()}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Average Rating
                  </Typography>
                  <Typography variant="h4">
                    {stats.avgRating.toFixed(1)}/5
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Out of Stock
                  </Typography>
                  <Typography variant="h4" color="error">
                    {stats.outOfStock}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>

        {/* Form Section */}
        <Grid item xs={12} md={5}>
          <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
              <Typography variant="h6" fontWeight="bold">
                {isEditing ? "Edit Product" : "Create New Product"}
              </Typography>
              {isEditing && (
                <Button
                  size="small"
                  startIcon={<CancelIcon />}
                  onClick={handleCreate}
                  sx={{ ml: "auto" }}
                >
                  Cancel
                </Button>
              )}
            </Box>

            <Box component="form" onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Product Title"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    multiline
                    rows={3}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Price ($)"
                    name="price"
                    type="number"
                    value={formData.price}
                    onChange={handleInputChange}
                    required
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Stock"
                    name="stock"
                    type="number"
                    value={formData.stock}
                    onChange={handleInputChange}
                    required
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Brand"
                    name="brand"
                    value={formData.brand}
                    onChange={handleInputChange}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Thumbnail URL"
                    name="thumbnail"
                    value={formData.thumbnail}
                    onChange={handleInputChange}
                    placeholder="https://example.com/image.jpg"
                  />
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ display: "flex", gap: 2 }}>
                    <Button
                      type="submit"
                      variant="contained"
                      startIcon={isEditing ? <SaveIcon /> : <AddIcon />}
                      disabled={loading}
                      sx={{ flex: 1 }}
                    >
                      {loading ? (
                        <CircularProgress size={24} />
                      ) : isEditing ? (
                        "Update Product"
                      ) : (
                        "Add Product"
                      )}
                    </Button>
                    <Button
                      variant="outlined"
                      onClick={() => dispatch(fetchProducts())}
                      startIcon={<RefreshIcon />}
                    >
                      Refresh
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </Box>

            {/* Categories */}
            <Box sx={{ mt: 4 }}>
              <Typography variant="subtitle1" gutterBottom>
                Available Categories
              </Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                {categories.map((category) => (
                  <Chip
                    key={category}
                    label={category}
                    onClick={() =>
                      setFormData({ ...formData, category })
                    }
                    color="primary"
                    variant="outlined"
                  />
                ))}
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* Products List */}
        <Grid item xs={12} md={7}>
          <Paper elevation={2} sx={{ borderRadius: 2 }}>
            <Box sx={{ p: 2, borderBottom: 1, borderColor: "divider" }}>
              <Typography variant="h6" fontWeight="bold">
                Products ({products.length})
              </Typography>
            </Box>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Title</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Price</TableCell>
                    <TableCell>Stock</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {products.slice(0, 10).map((product) => (
                    <TableRow key={product.id} hover>
                      <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center" }}>
                          <Box
                            component="img"
                            src={product.thumbnail}
                            alt={product.title}
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: 1,
                              mr: 2,
                            }}
                          />
                          <Typography>{product.title}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip label={product.category} size="small" />
                      </TableCell>
                      <TableCell>${product.price}</TableCell>
                      <TableCell>
                        <Chip
                          label={product.stock}
                          size="small"
                          color={product.stock > 0 ? "success" : "error"}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <IconButton
                          size="small"
                          onClick={() => handleViewDetails(product)}
                          title="View"
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => handleEdit(product.id)}
                          title="Edit"
                          color="primary"
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => handleDelete(product.id)}
                          title="Delete"
                          color="error"
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            {products.length === 0 && !loading && (
              <Alert severity="info" sx={{ m: 2 }}>
                No products found. Add your first product!
              </Alert>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Product Details Dialog */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        {dialogProduct && (
          <>
            <DialogTitle>Product Details</DialogTitle>
            <DialogContent>
              <Box sx={{ textAlign: "center", mb: 2 }}>
                <Box
                  component="img"
                  src={dialogProduct.thumbnail}
                  alt={dialogProduct.title}
                  sx={{
                    width: "100%",
                    maxHeight: 200,
                    objectFit: "contain",
                    borderRadius: 2,
                  }}
                />
              </Box>
              <Typography variant="h6" gutterBottom>
                {dialogProduct.title}
              </Typography>
              <Typography color="text.secondary" paragraph>
                {dialogProduct.description}
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Brand
                  </Typography>
                  <Typography>{dialogProduct.brand}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Category
                  </Typography>
                  <Typography>{dialogProduct.category}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Price
                  </Typography>
                  <Typography variant="h6" color="primary">
                    ${dialogProduct.price}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Stock
                  </Typography>
                  <Typography
                    color={dialogProduct.stock > 0 ? "success.main" : "error.main"}
                  >
                    {dialogProduct.stock} units
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Rating
                  </Typography>
                  <Typography>{dialogProduct.rating}/5</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Discount
                  </Typography>
                  <Typography>{dialogProduct.discountPercentage}%</Typography>
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpenDialog(false)}>Close</Button>
              <Button
                variant="contained"
                onClick={() => {
                  handleEdit(dialogProduct.id);
                  setOpenDialog(false);
                }}
              >
                Edit Product
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Container>
  );
};

export default CrudPage;