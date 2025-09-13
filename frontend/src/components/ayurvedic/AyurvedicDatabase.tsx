import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Box,
  Button,
  Typography,
  Grid,
  Card,
  CardContent,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Paper,
  LinearProgress,
  Pagination,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Divider
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  GridView as GridViewIcon,
  ViewList as ListViewIcon,
  Visibility as EyeIcon,
  Favorite as HeartIcon,
  FilterVintage as LeafIcon,
  Star as StarIcon,
  ChevronRight as ChevronRightIcon,
  Download as DownloadIcon,
  BarChart as BarChartIcon,
  ExpandMore as ExpandMoreIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import {
  IFoodItem,
  getAllFoodItems
} from '../../services/api';

interface Category {
  id: string;
  name: string;
  description: string;
  itemCount: number;
}

interface DatabaseStats {
  totalItems: number;
  categories: Record<string, number>;
  doshaDistribution: Record<string, number>;
  originDistribution: Record<string, number>;
  therapeuticProperties: string[];
}

interface AyurvedicDatabaseProps {
  showNotification: (message: string, severity?: 'success' | 'error' | 'info' | 'warning') => void;
}

const AyurvedicDatabase: React.FC<AyurvedicDatabaseProps> = ({ showNotification }) => {
  const [foodItems, setFoodItems] = useState<IFoodItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]); // Placeholder for actual categories
  const [stats, setStats] = useState<DatabaseStats | null>(null); // Placeholder for actual stats
  const [selectedItem, setSelectedItem] = useState<IFoodItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedDosha, setSelectedDosha] = useState<string>('');
  const [selectedOrigin, setSelectedOrigin] = useState<string>('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalFoodItems, setTotalFoodItems] = useState(0);
  const itemsPerPage = 20;

  const loadFoodItems = useCallback(async () => {
    setLoading(true);
    try {
      const params: { page?: number; limit?: number; category?: string; prakriti?: string } = {
        page: currentPage,
        limit: itemsPerPage,
      };

      if (selectedCategory) params.category = selectedCategory;
      if (selectedDosha) params.prakriti = selectedDosha; // Using prakriti as dosha for now

      const fetchedItems = await getAllFoodItems(params);
      setFoodItems(fetchedItems);
      // For now, totalFoodItems is just the length of fetched items
      setTotalFoodItems(fetchedItems.length); // This needs to come from a proper backend count

      // Simulate categories and stats from fetched food items
      const newCategories: Record<string, number> = {};
      const newDoshaDistribution: Record<string, number> = {};
      const newOriginDistribution: Record<string, number> = { Indian: 0, International: 0 };
      const therapeuticProps = new Set<string>();
      let total = 0;

      fetchedItems.forEach(item => {
        newCategories[item.category] = (newCategories[item.category] || 0) + 1;
        item.prakriti.split('-').forEach(dosha => {
          newDoshaDistribution[dosha] = (newDoshaDistribution[dosha] || 0) + 1;
        });
        // Assuming 'Indian' or 'International' can be derived or is a property
        // For now, placeholder for origin. Needs to be a property of IFoodItem or derived.
        if (item.name.toLowerCase().includes('indian') || item.category.toLowerCase().includes('indian')) {
          newOriginDistribution.Indian++;
        } else {
          newOriginDistribution.International++;
        }
        // Placeholder for therapeutic properties
        therapeuticProps.add('Digestive Aid');
        therapeuticProps.add('Immunity Booster');
        total++;
      });

      setCategories(Object.entries(newCategories).map(([name, count]) => ({ id: name, name, description: '', itemCount: count })));
      setStats({
        totalItems: total,
        categories: newCategories,
        doshaDistribution: newDoshaDistribution,
        originDistribution: newOriginDistribution,
        therapeuticProperties: Array.from(therapeuticProps),
      });

    } catch (error: any) {
      showNotification(error.message || 'Failed to load Ayurvedic items.', 'error');
    } finally {
      setLoading(false);
    }
  }, [currentPage, selectedCategory, selectedDosha, selectedOrigin, showNotification]);

  useEffect(() => {
    loadFoodItems();
  }, [loadFoodItems, searchQuery]); // Reload when filters or search change

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const handleFilterChange = (filterType: string, value: string) => {
    setCurrentPage(1);
    switch (filterType) {
      case 'category':
        setSelectedCategory(value);
        break;
      case 'dosha':
        setSelectedDosha(value);
        break;
      case 'origin':
        setSelectedOrigin(value);
        break;
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedDosha('');
    setSelectedOrigin('');
    setCurrentPage(1);
    showNotification('Filters cleared!', 'info');
  };

  const getDoshaColor = (dosha: string) => {
    switch (dosha.toLowerCase()) {
      case 'vata': return { bgcolor: '#e0f2fe', color: '#0288d1' };
      case 'pitta': return { bgcolor: '#ffe0b2', color: '#ef6c00' };
      case 'kapha': return { bgcolor: '#e8f5e9', color: '#2e7d32' };
      default: return { bgcolor: '#f5f5f5', color: '#616161' };
    }
  };

  const getOriginFlag = (origin: string) => {
    return origin === 'Indian' ? '🇮🇳' : '🌍'; // This needs real logic based on IFoodItem
  };

  return (
    <Box sx={{ p: 3, bgcolor: '#f0fdf4', minHeight: '100vh' }}>
      <Box sx={{ maxWidth: '1400px', mx: 'auto' }}>
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold', color: '#166534', mb: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <LeafIcon sx={{ mr: 2, fontSize: 40, color: '#16a34a' }} />
            Ayurvedic Database
          </Typography>
          <Typography variant="body1" sx={{ color: '#34d399', fontSize: '1.125rem', mb: 4 }}>
            Comprehensive collection of natural Ayurvedic items
          </Typography>
          
          {stats && (
            <Grid container spacing={3} justifyContent="center">
              <Grid item xs={12} sm={6} md={3}>
                <Card variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'white', borderColor: '#bbf7d0', boxShadow: 'none' }}>
                  <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#166534' }}>{stats.totalItems}</Typography>
                  <Typography variant="body2" sx={{ color: '#34d399' }}>Total Items</Typography>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'white', borderColor: '#bbf7d0', boxShadow: 'none' }}>
                  <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#2563eb' }}>{Object.keys(stats.categories).length}</Typography>
                  <Typography variant="body2" sx={{ color: '#60a5fa' }}>Categories</Typography>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'white', borderColor: '#bbf7d0', boxShadow: 'none' }}>
                  <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#8b5cf6' }}>{stats.therapeuticProperties.length}</Typography>
                  <Typography variant="body2" sx={{ color: '#a78bfa' }}>Therapeutic Properties</Typography>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'white', borderColor: '#bbf7d0', boxShadow: 'none' }}>
                  <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#f59e0b' }}>{stats.originDistribution.Indian + stats.originDistribution.International}</Typography>
                  <Typography variant="body2" sx={{ color: '#fbbf24' }}>Global Coverage</Typography>
                </Card>
              </Grid>
            </Grid>
          )}
        </Box>

        {/* Search and Filters */}
        <Paper elevation={3} sx={{ p: 3, mb: 4, borderRadius: 3, border: '1px solid #bbf7d0', boxShadow: 'none' }}>
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, gap: 2, alignItems: 'center' }}>
            {/* Search Bar */}
            <TextField
              fullWidth
              variant="outlined"
              placeholder="Search herbs, spices, fruits, vegetables..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: '#6b7280' }} />
                  </InputAdornment>
                ),
                sx: { borderRadius: 2, bgcolor: '#f8fafc', border: '1px solid #e0f2f1' }
              }}
              sx={{ flexGrow: 1 }}
            />

            {/* Filter Toggle */}
            <Button
              variant="contained"
              startIcon={<FilterIcon />}
              onClick={() => setShowFilters(!showFilters)}
              sx={{ bgcolor: '#16a34a', '&:hover': { bgcolor: '#15803d' }, borderRadius: 2, textTransform: 'none', py: 1.5 }}
            >
              Filters
            </Button>

            {/* View Mode Toggle */}
            <Box sx={{ display: 'flex', bgcolor: '#e0f2f1', borderRadius: 2, p: 0.5 }}>
              <IconButton
                onClick={() => setViewMode('grid')}
                sx={{
                  bgcolor: viewMode === 'grid' ? 'white' : 'transparent',
                  boxShadow: viewMode === 'grid' ? 1 : 'none',
                  '&:hover': { bgcolor: viewMode === 'grid' ? 'white' : '#dcfce7' }
                }}
              >
                <GridViewIcon sx={{ color: '#16a34a' }} />
              </IconButton>
              <IconButton
                onClick={() => setViewMode('list')}
                sx={{
                  bgcolor: viewMode === 'list' ? 'white' : 'transparent',
                  boxShadow: viewMode === 'list' ? 1 : 'none',
                  '&:hover': { bgcolor: viewMode === 'list' ? 'white' : '#dcfce7' }
                }}
              >
                <ListViewIcon sx={{ color: '#16a34a' }} />
              </IconButton>
            </Box>
          </Box>

          {/* Filters Panel */}
          {showFilters && (
            <Box sx={{ mt: 3, pt: 3, borderTop: '1px solid #e0f2f1' }}>
              <Grid container spacing={2}>
                {/* Category Filter */}
                <Grid item xs={12} md={4}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Category</InputLabel>
                    <Select
                      value={selectedCategory}
                      label="Category"
                      onChange={(e) => handleFilterChange('category', e.target.value)}
                      sx={{ borderRadius: 2 }}
                    >
                      <MenuItem value="">All Categories</MenuItem>
                      {categories.map(cat => (
                        <MenuItem key={cat.id} value={cat.id}>
                          {cat.name} ({cat.itemCount})
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                {/* Dosha Filter */}
                <Grid item xs={12} md={4}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Dosha</InputLabel>
                    <Select
                      value={selectedDosha}
                      label="Dosha"
                      onChange={(e) => handleFilterChange('dosha', e.target.value)}
                      sx={{ borderRadius: 2 }}
                    >
                      <MenuItem value="">All Doshas</MenuItem>
                      <MenuItem value="Vata">Vata</MenuItem>
                      <MenuItem value="Pitta">Pitta</MenuItem>
                      <MenuItem value="Kapha">Kapha</MenuItem>
                      <MenuItem value="Vata-Pitta">Vata-Pitta</MenuItem>
                      <MenuItem value="Pitta-Kapha">Pitta-Kapha</MenuItem>
                      <MenuItem value="Vata-Kapha">Vata-Kapha</MenuItem>
                      <MenuItem value="Sama">Sama</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                {/* Origin Filter */}
                <Grid item xs={12} md={4}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Origin</InputLabel>
                    <Select
                      value={selectedOrigin}
                      label="Origin"
                      onChange={(e) => handleFilterChange('origin', e.target.value)}
                      sx={{ borderRadius: 2 }}
                    >
                      <MenuItem value="">All Origins</MenuItem>
                      <MenuItem value="Indian">🇮🇳 Indian</MenuItem>
                      <MenuItem value="International">🌍 International</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Button
                  onClick={clearFilters}
                  sx={{ color: '#16a34a', fontWeight: 'medium', textTransform: 'none', '&:hover': { bgcolor: 'rgba(22, 163, 74, 0.05)' } }}
                >
                  Clear All Filters
                </Button>
                <Typography variant="body2" sx={{ color: '#6b7280' }}>
                  {totalFoodItems} items found
                </Typography>
              </Box>
            </Box>
          )}
        </Paper>

        {/* Items Display */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <LinearProgress sx={{ width: '100%', bgcolor: '#dcfce7', '& .MuiLinearProgress-bar': { bgcolor: '#16a34a' } }} />
          </Box>
        ) : (
          <>
            {foodItems.length === 0 && !loading ? (
              <Box sx={{ textAlign: 'center', py: 6, color: '#6b7280' }}>
                <Typography variant="h6" sx={{ mb: 2 }}>No Ayurvedic items found matching your criteria.</Typography>
                <Button variant="outlined" onClick={clearFilters} sx={{ borderColor: '#16a34a', color: '#16a34a', '&:hover': { bgcolor: 'rgba(22, 163, 74, 0.05)' } }}>Clear Filters</Button>
              </Box>
            ) : (
              <Grid container spacing={3} sx={{ mb: 4 }}>
                {foodItems.map((item) => (
                  <Grid item xs={12} sm={6} md={viewMode === 'grid' ? 3 : 12} key={item._id}>
                    <Card
                      variant="outlined"
                      sx={{
                        height: '100%',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease-in-out',
                        '&:hover': { transform: 'translateY(-4px)', boxShadow: 6 },
                        borderRadius: 3,
                        borderColor: '#dcfce7',
                        boxShadow: 'none'
                      }}
                      onClick={() => setSelectedItem(item)}
                    >
                      <CardContent sx={{ p: 3 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                          <Box sx={{ flexGrow: 1 }}>
                            <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#166534', mb: 0.5 }}>{item.name}</Typography>
                            <Typography variant="body2" sx={{ color: '#6b7280', fontStyle: 'italic' }}>{item.category}</Typography> {/* Using category for scientific name placeholder */}
                          </Box>
                          <Chip label={item.category} size="small" sx={{ bgcolor: '#dcfce7', color: '#16a34a', fontWeight: 'medium' }} />
                        </Box>

                        <Box sx={{ mb: 2 }}>
                          <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>Dosha Compatibility:</Typography>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {item.prakriti.split('-').map((d) => (
                              <Chip key={d} label={d} size="small" sx={getDoshaColor(d)} />
                            ))}
                          </Box>
                        </Box>

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
                          <Typography variant="body2" sx={{ color: '#6b7280' }}>
                            {item.calories} cal / {item.quantity}{item.unit}
                          </Typography>
                          <IconButton size="small" sx={{ color: '#34d399' }}>
                            <ChevronRightIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}

            {/* Pagination */}
            {totalFoodItems > itemsPerPage && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Pagination
                  count={Math.ceil(totalFoodItems / itemsPerPage)}
                  page={currentPage}
                  onChange={(event, value) => setCurrentPage(value)}
                  color="primary"
                  sx={{ '& .MuiPaginationItem-root': { color: '#16a34a' }, '& .Mui-selected': { bgcolor: '#16a34a', color: 'white' } }}
                />
              </Box>
            )}
          </>
        )}

        {/* Item Detail Dialog */}
        {selectedItem && (
          <Dialog
            open={Boolean(selectedItem)}
            onClose={() => setSelectedItem(null)}
            maxWidth="md"
            fullWidth
            PaperProps={{ sx: { borderRadius: 3, border: '1px solid #bbf7d0', boxShadow: 'none' } }}
          >
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
              <Typography variant="h5" component="h2" sx={{ fontWeight: 'bold', color: '#166534' }}>{selectedItem.name}</Typography>
              <IconButton onClick={() => setSelectedItem(null)} sx={{ color: '#6b7280' }}>
                <CloseIcon />
              </IconButton>
            </DialogTitle>
            <DialogContent dividers sx={{ pt: 2 }}>
              <Grid container spacing={3}>
                {/* Basic Information */}
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" sx={{ fontWeight: 'semibold', color: '#166534', mb: 2 }}>Basic Information</Typography>
                  <Box sx={{ bgcolor: '#f8fafc', p: 2, borderRadius: 2, border: '1px solid #e0f2f1' }}>
                    <Typography variant="body2" sx={{ mb: 1 }}><strong>Category:</strong> {selectedItem.category}</Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}><strong>Prakriti:</strong> {selectedItem.prakriti}</Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}><strong>Rasa (Taste):</strong> {selectedItem.rasa.join(', ')}</Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}><strong>Virya (Potency):</strong> {selectedItem.virya}</Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}><strong>Vipaka (Post-digestive effect):</strong> {selectedItem.vipaka}</Typography>
                  </Box>
                </Grid>

                {/* Nutritional Profile */}
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" sx={{ fontWeight: 'semibold', color: '#166534', mb: 2 }}>Nutritional Profile</Typography>
                  <Box sx={{ bgcolor: '#f8fafc', p: 2, borderRadius: 2, border: '1px solid #e0f2f1' }}>
                    <Typography variant="body2" sx={{ mb: 1 }}><strong>Calories:</strong> {selectedItem.calories} kcal</Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}><strong>Protein:</strong> {selectedItem.protein} g</Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}><strong>Carbohydrates:</strong> {selectedItem.carbs} g</Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}><strong>Fat:</strong> {selectedItem.fat} g</Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}><strong>Fiber:</strong> {selectedItem.fiber} g</Typography>
                  </Box>
                </Grid>

                {/* Usage Information */}
                <Grid item xs={12}>
                  <Typography variant="h6" sx={{ fontWeight: 'semibold', color: '#166534', mb: 2 }}>Usage Information</Typography>
                  <Accordion elevation={0} sx={{ border: '1px solid #e0f2f1', borderRadius: 2, mb: 1, '&:before': { display: 'none' } }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ bgcolor: '#f8fafc', borderRadius: 2 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 'medium', color: '#374151' }}>Recommended Dosage</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Typography variant="body2" color="text.secondary">{/* Placeholder or derive from IFoodItem */}</Typography>
                    </AccordionDetails>
                  </Accordion>
                  <Accordion elevation={0} sx={{ border: '1px solid #e0f2f1', borderRadius: 2, mb: 1, '&:before': { display: 'none' } }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ bgcolor: '#f8fafc', borderRadius: 2 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 'medium', color: '#374151' }}>Preparation Methods</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Typography variant="body2" color="text.secondary">{/* Placeholder or derive from IFoodItem */}</Typography>
                    </AccordionDetails>
                  </Accordion>
                  <Accordion elevation={0} sx={{ border: '1px solid #e0f2f1', borderRadius: 2, '&:before': { display: 'none' } }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ bgcolor: '#f8fafc', borderRadius: 2 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 'medium', color: '#374151' }}>Contraindications</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Typography variant="body2" color="text.secondary">{/* Placeholder or derive from IFoodItem */}</Typography>
                    </AccordionDetails>
                  </Accordion>
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions sx={{ p: 3, borderTop: '1px solid #e0f2f1' }}>
              <Button onClick={() => setSelectedItem(null)} sx={{ color: '#6b7280', textTransform: 'none' }}>Close</Button>
              <Button variant="contained" startIcon={<BarChartIcon />} sx={{ bgcolor: '#16a34a', '&:hover': { bgcolor: '#15803d' }, textTransform: 'none' }}>View Analytics</Button>
              <Button variant="outlined" startIcon={<DownloadIcon />} sx={{ borderColor: '#16a34a', color: '#16a34a', '&:hover': { bgcolor: 'rgba(22, 163, 74, 0.05)' }, textTransform: 'none' }}>Export Data</Button>
            </DialogActions>
          </Dialog>
        )}
      </Box>
    </Box>
  );
};

export default AyurvedicDatabase;