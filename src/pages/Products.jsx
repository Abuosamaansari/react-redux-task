import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchProducts,
  deleteProduct,
  clearError,
} from "../features/products/productSlice";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  IconButton,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Grid,
  Chip,
  Rating,
} from "@mui/material";
import {
  Delete as DeleteIcon,
  Edit as EditIcon,
  Add as AddIcon,
  Visibility as ViewIcon,
  Refresh as RefreshIcon,
} from "@mui/icons-material";

const Products = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { products, loading, error, total } = useSelector(
    (state) => state.products
  );
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    dispatch(fetchProducts());
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      dispatch(deleteProduct(id));
    }
  };

  const handleViewDetails = (product) => {
    setSelectedProduct(product);
  };

  const handleAddProduct = () => {
    navigate("/crud?action=create");
  };

  const handleEditProduct = (id) => {
    navigate(`/crud?action=edit&id=${id}`);
  };

  if (loading && products.length === 0) {
    return (
      <Container sx={{ mt: 4, display: "flex", justifyContent: "center" }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Grid container justifyContent="space-between" alignItems="center">
          <Grid item>
            <Typography variant="h4" fontWeight="bold" gutterBottom>
              Products List
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Total Products: {total} | Showing: {products.length}
            </Typography>
          </Grid>
          <Grid item>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleAddProduct}
              sx={{ mr: 1 }}
            >
              Add Product
            </Button>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={() => dispatch(fetchProducts())}
            >
              Refresh
            </Button>
          </Grid>
        </Grid>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={selectedProduct ? 8 : 12}>
          <Paper elevation={2} sx={{ borderRadius: 2 }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "action.hover" }}>
                    <TableCell>
                      <Typography fontWeight="bold">ID</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography fontWeight="bold">Thumbnail</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography fontWeight="bold">Title</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography fontWeight="bold">Brand</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography fontWeight="bold">Category</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography fontWeight="bold">Price</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography fontWeight="bold">Rating</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography fontWeight="bold">Stock</Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography fontWeight="bold">Actions</Typography>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {products.map((product) => (
                    <TableRow
                      key={product.id}
                      hover
                      sx={{
                        "&:hover": { backgroundColor: "action.hover" },
                        cursor: "pointer",
                      }}
                      onClick={() => handleViewDetails(product)}
                    >
                      <TableCell>{product.id}</TableCell>
                      <TableCell>
                        <Box
                          component="img"
                          src={product.thumbnail}
                          alt={product.title}
                          sx={{
                            width: 50,
                            height: 50,
                            borderRadius: 1,
                            objectFit: "cover",
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography fontWeight="medium">
                          {product.title}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={product.brand}
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={product.category}
                          size="small"
                          color="secondary"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography fontWeight="bold" color="primary">
                          ${product.price}
                        </Typography>
                        {product.discountPercentage && (
                          <Typography variant="caption" color="error">
                            {product.discountPercentage}% off
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center" }}>
                          <Rating
                            value={product.rating}
                            precision={0.1}
                            readOnly
                            size="small"
                          />
                          <Typography variant="body2" sx={{ ml: 1 }}>
                            {product.rating}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={product.stock}
                          size="small"
                          color={product.stock > 50 ? "success" : "warning"}
                          variant="filled"
                        />
                      </TableCell>
                      <TableCell align="center">
                        <IconButton
                          color="info"
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewDetails(product);
                          }}
                          title="View Details"
                        >
                          <ViewIcon />
                        </IconButton>
                        <IconButton
                          color="primary"
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditProduct(product.id);
                          }}
                          title="Edit"
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          color="error"
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(product.id);
                          }}
                          title="Delete"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        {selectedProduct && (
          <Grid item xs={12} md={4}>
            <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
                <Typography variant="h6" fontWeight="bold">
                  Product Details
                </Typography>
                <Button
                  size="small"
                  onClick={() => setSelectedProduct(null)}
                  color="inherit"
                >
                  Close
                </Button>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Box
                  component="img"
                  src={selectedProduct.thumbnail}
                  alt={selectedProduct.title}
                  sx={{
                    width: "100%",
                    height: 200,
                    borderRadius: 2,
                    objectFit: "cover",
                    mb: 2,
                  }}
                />
                <Typography variant="h6" gutterBottom>
                  {selectedProduct.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" paragraph>
                  {selectedProduct.description}
                </Typography>
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Card variant="outlined">
                    <CardContent sx={{ p: 2 }}>
                      <Typography variant="caption" color="text.secondary">
                        Price
                      </Typography>
                      <Typography variant="h6" color="primary">
                        ${selectedProduct.price}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={6}>
                  <Card variant="outlined">
                    <CardContent sx={{ p: 2 }}>
                      <Typography variant="caption" color="text.secondary">
                        Stock
                      </Typography>
                      <Typography
                        variant="h6"
                        color={
                          selectedProduct.stock > 50 ? "success.main" : "warning.main"
                        }
                      >
                        {selectedProduct.stock}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                    <Rating value={selectedProduct.rating} readOnly precision={0.1} />
                    <Typography variant="body2" sx={{ ml: 1 }}>
                      {selectedProduct.rating}/5
                    </Typography>
                  </Box>
                  <Chip label={selectedProduct.brand} sx={{ mr: 1 }} />
                  <Chip label={selectedProduct.category} color="secondary" />
                </Grid>
              </Grid>

              <Box sx={{ mt: 3 }}>
                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<EditIcon />}
                  onClick={() => handleEditProduct(selectedProduct.id)}
                >
                  Edit Product
                </Button>
              </Box>
            </Paper>
          </Grid>
        )}
      </Grid>

      {products.length === 0 && !loading && (
        <Alert severity="info" sx={{ mt: 3 }}>
          No products found. Try refreshing the page.
        </Alert>
      )}
    </Container>
  );
};

export default Products;