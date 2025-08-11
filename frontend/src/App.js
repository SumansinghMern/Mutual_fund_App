import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import './App.css';

// Lucide React Icons
import { 
  Search, 
  Filter, 
  TrendingUp, 
  TrendingDown, 
  IndianRupee, 
  Calculator,
  PieChart,
  ArrowRight,
  Star,
  Shield,
  Clock,
  Users,
  ChevronDown,
  ChevronUp,
  Wallet,
  CreditCard,
  Smartphone,
  CheckCircle,
  AlertCircle,
  X,
  Menu,
  Home,
  BarChart3,
  User,
  Settings
} from 'lucide-react';

// Shadcn UI Components
import { Button } from './components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { Input } from './components/ui/input';
import { Badge } from './components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Label } from './components/ui/label';
import { Separator } from './components/ui/separator';
import { Progress } from './components/ui/progress';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from './components/ui/sheet';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL;

const App = () => {
  const [funds, setFunds] = useState([]);
  const [filteredFunds, setFilteredFunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [activeTab, setActiveTab] = useState('discover');
  const [selectedFund, setSelectedFund] = useState(null);
  const [investmentAmount, setInvestmentAmount] = useState('');
  const [investmentType, setInvestmentType] = useState('lumpsum');
  const [sipAmount, setSipAmount] = useState('5000');
  const [sipYears, setSipYears] = useState('10');
  const [expectedReturn, setExpectedReturn] = useState('12');
  const [sipResult, setSipResult] = useState(null);
  const [portfolio, setPortfolio] = useState(null);
  const [userId] = useState('demo-user-123');

  // Load mutual funds data
  useEffect(() => {
    const fetchFunds = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${API_BASE_URL}/api/funds?limit=100`);
        setFunds(response.data);
        setFilteredFunds(response.data);
        
        // Load categories
        const categoriesResponse = await axios.get(`${API_BASE_URL}/api/categories`);
        setCategories(categoriesResponse.data.categories || []);
        
      } catch (error) {
        console.error('Error fetching funds:', error);
        // Fallback to mock data if API fails
        setFunds([]);
        setFilteredFunds([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFunds();
  }, []);

  // Filter funds based on search and category
  useEffect(() => {
    let filtered = funds;

    if (searchTerm) {
      filtered = filtered.filter(fund => 
        fund.scheme_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        fund.fund_house.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategory && selectedCategory !== 'all') {
      filtered = filtered.filter(fund => fund.category === selectedCategory);
    }

    setFilteredFunds(filtered);
  }, [funds, searchTerm, selectedCategory]);

  // SIP Calculator
  const calculateSIP = async () => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/sip-calculator`, {
        monthly_investment: parseFloat(sipAmount),
        duration_years: parseInt(sipYears),
        expected_return: parseFloat(expectedReturn)
      });
      setSipResult(response.data);
    } catch (error) {
      console.error('Error calculating SIP:', error);
    }
  };

  // Mock Investment
  const handleInvestment = async (fund) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/invest`, {
        user_id: userId,
        scheme_code: fund.scheme_code,
        amount: parseFloat(investmentAmount),
        investment_type: investmentType,
        payment_method: 'UPI'
      });
      
      alert(`Investment successful! Units allotted: ${response.data.units_allotted}`);
      setInvestmentAmount('');
      // Refresh portfolio
      fetchPortfolio();
    } catch (error) {
      console.error('Error making investment:', error);
      alert('Investment failed. Please try again.');
    }
  };

  // Fetch Portfolio
  const fetchPortfolio = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/portfolio/${userId}`);
      setPortfolio(response.data);
    } catch (error) {
      console.error('Error fetching portfolio:', error);
    }
  };

  useEffect(() => {
    if (activeTab === 'portfolio') {
      fetchPortfolio();
    }
  }, [activeTab]);

  // Mobile Navigation Component
  const MobileNav = () => (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="fixed top-4 left-4 z-50 md:hidden">
          <Menu className="h-4 w-4" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-80">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <IndianRupee className="h-6 w-6 text-blue-600" />
            MutualFund Pro
          </SheetTitle>
        </SheetHeader>
        <div className="mt-6 space-y-4">
          <Button
            variant={activeTab === 'discover' ? 'default' : 'outline'}
            className="w-full justify-start"
            onClick={() => setActiveTab('discover')}
          >
            <Home className="h-4 w-4 mr-2" />
            Discover Funds
          </Button>
          <Button
            variant={activeTab === 'calculator' ? 'default' : 'outline'}
            className="w-full justify-start"
            onClick={() => setActiveTab('calculator')}
          >
            <Calculator className="h-4 w-4 mr-2" />
            SIP Calculator
          </Button>
          <Button
            variant={activeTab === 'portfolio' ? 'default' : 'outline'}
            className="w-full justify-start"
            onClick={() => setActiveTab('portfolio')}
          >
            <PieChart className="h-4 w-4 mr-2" />
            My Portfolio
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );

  // Fund Card Component
  const FundCard = ({ fund }) => (
    <Card className="hover:shadow-lg transition-shadow border-l-4 border-l-blue-500">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <h3 className="font-semibold text-sm leading-tight mb-2">{fund.scheme_name}</h3>
            <p className="text-xs text-gray-600">{fund.fund_house}</p>
          </div>
          <Badge variant="secondary" className="text-xs">
            {fund.risk_rating || 'Moderate'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-2xl font-bold text-blue-600">₹{fund.nav}</span>
          <div className="text-right">
            <div className="flex items-center gap-1 text-green-600">
              <TrendingUp className="h-3 w-3" />
              <span className="text-xs">{fund.returns_1y || 12.5}% (1Y)</span>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="text-center">
            <p className="text-gray-500">1Y</p>
            <p className="font-medium text-green-600">{fund.returns_1y || 12.5}%</p>
          </div>
          <div className="text-center">
            <p className="text-gray-500">3Y</p>
            <p className="font-medium text-green-600">{fund.returns_3y || 15.2}%</p>
          </div>
          <div className="text-center">
            <p className="text-gray-500">5Y</p>
            <p className="font-medium text-green-600">{fund.returns_5y || 18.7}%</p>
          </div>
        </div>

        <div className="text-xs text-gray-600">
          <p>Min. Investment: ₹{fund.minimum_investment || 500}</p>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <Button className="w-full" size="sm" onClick={() => setSelectedFund(fund)}>
              Invest Now <ArrowRight className="h-3 w-3 ml-1" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-lg">{fund.scheme_name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Current NAV</p>
                    <p className="font-bold text-lg">₹{fund.nav}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">1Y Returns</p>
                    <p className="font-bold text-green-600">{fund.returns_1y || 12.5}%</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <Label htmlFor="investment-type">Investment Type</Label>
                  <Select value={investmentType} onValueChange={setInvestmentType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="lumpsum">Lump Sum</SelectItem>
                      <SelectItem value="sip">SIP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="amount">
                    {investmentType === 'sip' ? 'Monthly Amount' : 'Investment Amount'}
                  </Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="Enter amount"
                    value={investmentAmount}
                    onChange={(e) => setInvestmentAmount(e.target.value)}
                  />
                </div>

                <div className="flex gap-2">
                  <Button 
                    className="flex-1" 
                    onClick={() => handleInvestment(fund)}
                    disabled={!investmentAmount}
                  >
                    <Wallet className="h-4 w-4 mr-2" />
                    Invest Now
                  </Button>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );

  // Main App Content
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Mobile Navigation */}
      <MobileNav />

      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-2">
                <div className="bg-blue-600 p-2 rounded-lg">
                  <IndianRupee className="h-6 w-6 text-white" />
                </div>
                <h1 className="text-xl font-bold text-gray-900">MutualFund Pro</h1>
              </div>
            </div>
            
            <div className="hidden md:flex items-center gap-4">
              <Badge variant="outline" className="bg-green-50 text-green-700">
                Live NAV Data
              </Badge>
              <Button variant="outline" size="sm">
                <User className="h-4 w-4 mr-2" />
                Profile
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          {/* Desktop Navigation */}
          <TabsList className="hidden md:grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="discover" className="flex items-center gap-2">
              <Home className="h-4 w-4" />
              Discover Funds
            </TabsTrigger>
            <TabsTrigger value="calculator" className="flex items-center gap-2">
              <Calculator className="h-4 w-4" />
              SIP Calculator
            </TabsTrigger>
            <TabsTrigger value="portfolio" className="flex items-center gap-2">
              <PieChart className="h-4 w-4" />
              My Portfolio
            </TabsTrigger>
          </TabsList>

          {/* Mobile Bottom Navigation */}
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 md:hidden z-50">
            <TabsList className="grid w-full grid-cols-3 h-16 bg-transparent">
              <TabsTrigger value="discover" className="flex-col gap-1">
                <Home className="h-4 w-4" />
                <span className="text-xs">Discover</span>
              </TabsTrigger>
              <TabsTrigger value="calculator" className="flex-col gap-1">
                <Calculator className="h-4 w-4" />
                <span className="text-xs">Calculator</span>
              </TabsTrigger>
              <TabsTrigger value="portfolio" className="flex-col gap-1">
                <PieChart className="h-4 w-4" />
                <span className="text-xs">Portfolio</span>
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Discover Funds Tab */}
          <TabsContent value="discover" className="space-y-6 pb-20 md:pb-6">
            {/* Hero Section */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 text-white">
              <h2 className="text-2xl font-bold mb-2">Invest in Top Mutual Funds</h2>
              <p className="text-blue-100 mb-4">Start your wealth creation journey with India's best mutual funds</p>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-lg font-bold">{funds.length}</div>
                  <div className="text-xs text-blue-200">Funds Available</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold">₹500</div>
                  <div className="text-xs text-blue-200">Min. Investment</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold">15.2%</div>
                  <div className="text-xs text-blue-200">Avg. Returns</div>
                </div>
              </div>
            </div>

            {/* Search and Filters */}
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search funds or AMC name..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.slice(0, 10).map((category) => (
                    <SelectItem key={category} value={category}>
                      {category.replace('Open Ended Schemes', '').substring(0, 50)}...
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Funds List */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i} className="animate-pulse">
                    <CardHeader>
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </CardHeader>
                    <CardContent>
                      <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
                      <div className="h-10 bg-gray-200 rounded"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredFunds.slice(0, 50).map((fund) => (
                  <FundCard key={fund.scheme_code} fund={fund} />
                ))}
              </div>
            )}

            {filteredFunds.length === 0 && !loading && (
              <div className="text-center py-12">
                <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No funds found</h3>
                <p className="text-gray-600">Try adjusting your search or filter criteria</p>
              </div>
            )}
          </TabsContent>

          {/* SIP Calculator Tab */}
          <TabsContent value="calculator" className="space-y-6 pb-20 md:pb-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="h-5 w-5" />
                  SIP Calculator
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="sip-amount">Monthly Investment Amount</Label>
                      <Input
                        id="sip-amount"
                        type="number"
                        value={sipAmount}
                        onChange={(e) => setSipAmount(e.target.value)}
                        placeholder="5000"
                      />
                    </div>

                    <div>
                      <Label htmlFor="sip-years">Investment Duration (Years)</Label>
                      <Input
                        id="sip-years"
                        type="number"
                        value={sipYears}
                        onChange={(e) => setSipYears(e.target.value)}
                        placeholder="10"
                      />
                    </div>

                    <div>
                      <Label htmlFor="expected-return">Expected Annual Return (%)</Label>
                      <Input
                        id="expected-return"
                        type="number"
                        value={expectedReturn}
                        onChange={(e) => setExpectedReturn(e.target.value)}
                        placeholder="12"
                      />
                    </div>

                    <Button onClick={calculateSIP} className="w-full">
                      Calculate Returns
                    </Button>
                  </div>

                  {sipResult && (
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-xl">
                      <h3 className="font-bold text-lg mb-4 text-green-800">Calculation Result</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Total Investment:</span>
                          <span className="font-medium">₹{sipResult.total_invested?.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Future Value:</span>
                          <span className="font-bold text-green-600">₹{sipResult.future_value?.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Total Returns:</span>
                          <span className="font-bold text-green-600">₹{sipResult.total_returns?.toLocaleString()}</span>
                        </div>
                        <Separator />
                        <div className="flex justify-between text-lg">
                          <span className="font-medium">Return %:</span>
                          <span className="font-bold text-green-600">{sipResult.return_percentage}%</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Portfolio Tab */}
          <TabsContent value="portfolio" className="space-y-6 pb-20 md:pb-6">
            {portfolio ? (
              <div className="space-y-6">
                {/* Portfolio Summary */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <PieChart className="h-5 w-5" />
                      Portfolio Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center p-4 bg-blue-50 rounded-lg">
                        <p className="text-sm text-gray-600">Invested</p>
                        <p className="text-xl font-bold text-blue-600">₹{portfolio.total_invested?.toLocaleString()}</p>
                      </div>
                      <div className="text-center p-4 bg-green-50 rounded-lg">
                        <p className="text-sm text-gray-600">Current Value</p>
                        <p className="text-xl font-bold text-green-600">₹{portfolio.current_value?.toLocaleString()}</p>
                      </div>
                      <div className="text-center p-4 bg-emerald-50 rounded-lg">
                        <p className="text-sm text-gray-600">Returns</p>
                        <p className="text-xl font-bold text-emerald-600">₹{portfolio.total_returns?.toLocaleString()}</p>
                      </div>
                      <div className="text-center p-4 bg-purple-50 rounded-lg">
                        <p className="text-sm text-gray-600">Return %</p>
                        <p className="text-xl font-bold text-purple-600">{portfolio.return_percentage?.toFixed(2)}%</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Investments List */}
                {portfolio.investments && portfolio.investments.length > 0 ? (
                  <Card>
                    <CardHeader>
                      <CardTitle>Your Investments</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {portfolio.investments.map((investment) => (
                          <div key={investment.id} className="border rounded-lg p-4">
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-medium">{investment.scheme_name}</h4>
                              <Badge variant="outline">{investment.investment_type}</Badge>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                              <div>
                                <p className="text-gray-600">Amount</p>
                                <p className="font-medium">₹{investment.amount}</p>
                              </div>
                              <div>
                                <p className="text-gray-600">NAV</p>
                                <p className="font-medium">₹{investment.nav}</p>
                              </div>
                              <div>
                                <p className="text-gray-600">Units</p>
                                <p className="font-medium">{investment.units?.toFixed(4)}</p>
                              </div>
                              <div>
                                <p className="text-gray-600">Date</p>
                                <p className="font-medium">{new Date(investment.transaction_date).toLocaleDateString()}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <Card>
                    <CardContent className="text-center py-12">
                      <Wallet className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium mb-2">No investments yet</h3>
                      <p className="text-gray-600 mb-4">Start investing in mutual funds to see your portfolio</p>
                      <Button onClick={() => setActiveTab('discover')}>
                        Explore Funds
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <div className="animate-pulse space-y-4">
                    <div className="h-12 w-12 bg-gray-200 rounded-full mx-auto"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/3 mx-auto"></div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default App;