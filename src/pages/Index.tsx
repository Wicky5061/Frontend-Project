import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { 
  DollarSign, 
  Users, 
  TrendingUp, 
  Clock,
  Plus,
  Search,
  Calendar,
  AlertCircle,
  CheckCircle,
  Wallet
} from "lucide-react";

interface Loan {
  id: string;
  borrowerName: string;
  amount: number;
  interestRate: number;
  duration: number;
  startDate: string;
  status: "active" | "pending" | "completed" | "overdue";
  payments: Payment[];
  totalPaid: number;
}

interface Payment {
  id: string;
  date: string;
  amount: number;
  type: "principal" | "interest" | "both";
}

const Index = () => {
  const [userRole, setUserRole] = useState<"admin" | "lender" | "borrower" | "analyst">("lender");
  const [loans, setLoans] = useState<Loan[]>([
    {
      id: "1",
      borrowerName: "Rajesh Kumar",
      amount: 500000,
      interestRate: 12,
      duration: 24,
      startDate: "2024-01-15",
      status: "active",
      payments: [
        { id: "p1", date: "2024-02-15", amount: 25000, type: "both" },
        { id: "p2", date: "2024-03-15", amount: 25000, type: "both" },
      ],
      totalPaid: 50000,
    },
    {
      id: "2",
      borrowerName: "Priya Sharma",
      amount: 300000,
      interestRate: 10,
      duration: 12,
      startDate: "2024-03-01",
      status: "active",
      payments: [
        { id: "p3", date: "2024-04-01", amount: 28000, type: "both" },
      ],
      totalPaid: 28000,
    },
  ]);

  const [isAddLoanOpen, setIsAddLoanOpen] = useState(false);
  const [newLoan, setNewLoan] = useState({
    borrowerName: "",
    amount: "",
    interestRate: "",
    duration: "",
  });

  const [isAddPaymentOpen, setIsAddPaymentOpen] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState<string>("");
  const [paymentAmount, setPaymentAmount] = useState("");

  const calculateStats = () => {
    const totalLoaned = loans.reduce((sum, loan) => sum + loan.amount, 0);
    const totalReceived = loans.reduce((sum, loan) => sum + loan.totalPaid, 0);
    const activeLoans = loans.filter(l => l.status === "active").length;
    const avgInterest = loans.reduce((sum, loan) => sum + loan.interestRate, 0) / loans.length || 0;

    return { totalLoaned, totalReceived, activeLoans, avgInterest };
  };

  const stats = calculateStats();

  const handleAddLoan = () => {
    if (!newLoan.borrowerName || !newLoan.amount || !newLoan.interestRate || !newLoan.duration) {
      toast({
        title: "Error",
        description: "Please fill all fields",
        variant: "destructive",
      });
      return;
    }

    const loan: Loan = {
      id: Date.now().toString(),
      borrowerName: newLoan.borrowerName,
      amount: parseFloat(newLoan.amount),
      interestRate: parseFloat(newLoan.interestRate),
      duration: parseInt(newLoan.duration),
      startDate: new Date().toISOString().split('T')[0],
      status: "active",
      payments: [],
      totalPaid: 0,
    };

    setLoans([...loans, loan]);
    setNewLoan({ borrowerName: "", amount: "", interestRate: "", duration: "" });
    setIsAddLoanOpen(false);
    
    toast({
      title: "Success",
      description: `Loan for ${loan.borrowerName} added successfully!`,
    });
  };

  const handleAddPayment = () => {
    if (!selectedLoan || !paymentAmount) {
      toast({
        title: "Error",
        description: "Please select a loan and enter payment amount",
        variant: "destructive",
      });
      return;
    }

    const updatedLoans = loans.map(loan => {
      if (loan.id === selectedLoan) {
        const payment: Payment = {
          id: Date.now().toString(),
          date: new Date().toISOString().split('T')[0],
          amount: parseFloat(paymentAmount),
          type: "both",
        };
        
        const newTotalPaid = loan.totalPaid + parseFloat(paymentAmount);
        const isComplete = newTotalPaid >= loan.amount;

        return {
          ...loan,
          payments: [...loan.payments, payment],
          totalPaid: newTotalPaid,
          status: isComplete ? "completed" : loan.status,
        };
      }
      return loan;
    });

    setLoans(updatedLoans);
    setPaymentAmount("");
    setIsAddPaymentOpen(false);
    
    toast({
      title: "Payment Recorded",
      description: `Payment of ₹${parseFloat(paymentAmount).toLocaleString()} recorded successfully!`,
    });
  };

  const getStatusColor = (status: Loan["status"]) => {
    switch (status) {
      case "active": return "bg-success text-success-foreground";
      case "completed": return "bg-secondary text-secondary-foreground";
      case "pending": return "bg-warning text-warning-foreground";
      case "overdue": return "bg-destructive text-destructive-foreground";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const calculateMonthlyPayment = (loan: Loan) => {
    const monthlyRate = loan.interestRate / 100 / 12;
    const payment = (loan.amount * monthlyRate * Math.pow(1 + monthlyRate, loan.duration)) / 
                   (Math.pow(1 + monthlyRate, loan.duration) - 1);
    return payment;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-secondary">
                <Wallet className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">LoanTrack Pro</h1>
                <p className="text-sm text-muted-foreground">Loan Management System</p>
              </div>
            </div>
            
            <Select value={userRole} onValueChange={(value: any) => setUserRole(value)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="lender">Lender</SelectItem>
                <SelectItem value="borrower">Borrower</SelectItem>
                <SelectItem value="analyst">Financial Analyst</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Loaned</CardTitle>
              <DollarSign className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">₹{stats.totalLoaned.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">Principal amount</p>
            </CardContent>
          </Card>

          <Card className="shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Received</CardTitle>
              <TrendingUp className="h-5 w-5 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">₹{stats.totalReceived.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">Payments collected</p>
            </CardContent>
          </Card>

          <Card className="shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Loans</CardTitle>
              <Users className="h-5 w-5 text-secondary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.activeLoans}</div>
              <p className="text-xs text-muted-foreground mt-1">Currently active</p>
            </CardContent>
          </Card>

          <Card className="shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Avg Interest</CardTitle>
              <Clock className="h-5 w-5 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.avgInterest.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground mt-1">Average rate</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Loans List */}
          <div className="lg:col-span-2">
            <Card className="shadow-lg">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-2xl">Loan Portfolio</CardTitle>
                    <CardDescription>Manage and track all loans</CardDescription>
                  </div>
                  <Dialog open={isAddLoanOpen} onOpenChange={setIsAddLoanOpen}>
                    <DialogTrigger asChild>
                      <Button className="bg-gradient-to-r from-primary to-secondary hover:opacity-90">
                        <Plus className="h-4 w-4 mr-2" />
                        New Loan
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle>Add New Loan</DialogTitle>
                        <DialogDescription>Enter borrower and loan details</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="borrowerName">Borrower Name</Label>
                          <Input
                            id="borrowerName"
                            placeholder="Enter borrower name"
                            value={newLoan.borrowerName}
                            onChange={(e) => setNewLoan({ ...newLoan, borrowerName: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="amount">Loan Amount (₹)</Label>
                          <Input
                            id="amount"
                            type="number"
                            placeholder="Enter amount"
                            value={newLoan.amount}
                            onChange={(e) => setNewLoan({ ...newLoan, amount: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="interest">Interest Rate (%)</Label>
                          <Input
                            id="interest"
                            type="number"
                            placeholder="Enter interest rate"
                            value={newLoan.interestRate}
                            onChange={(e) => setNewLoan({ ...newLoan, interestRate: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="duration">Duration (months)</Label>
                          <Input
                            id="duration"
                            type="number"
                            placeholder="Enter duration"
                            value={newLoan.duration}
                            onChange={(e) => setNewLoan({ ...newLoan, duration: e.target.value })}
                          />
                        </div>
                      </div>
                      <Button onClick={handleAddLoan} className="w-full">Add Loan</Button>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {loans.map((loan) => {
                    const monthlyPayment = calculateMonthlyPayment(loan);
                    const remainingAmount = loan.amount - loan.totalPaid;
                    const progressPercentage = (loan.totalPaid / loan.amount) * 100;

                    return (
                      <Card key={loan.id} className="border-2 hover:border-primary/50 transition-colors">
                        <CardContent className="pt-6">
                          <div className="space-y-4">
                            <div className="flex items-start justify-between">
                              <div>
                                <h3 className="font-semibold text-lg text-foreground">{loan.borrowerName}</h3>
                                <p className="text-sm text-muted-foreground">Loan ID: {loan.id}</p>
                              </div>
                              <Badge className={getStatusColor(loan.status)}>
                                {loan.status.toUpperCase()}
                              </Badge>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm text-muted-foreground">Principal</p>
                                <p className="text-lg font-semibold text-foreground">₹{loan.amount.toLocaleString()}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Interest Rate</p>
                                <p className="text-lg font-semibold text-foreground">{loan.interestRate}%</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Duration</p>
                                <p className="text-lg font-semibold text-foreground">{loan.duration} months</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Monthly EMI</p>
                                <p className="text-lg font-semibold text-foreground">₹{monthlyPayment.toLocaleString(undefined, {maximumFractionDigits: 0})}</p>
                              </div>
                            </div>

                            <div>
                              <div className="flex justify-between text-sm mb-2">
                                <span className="text-muted-foreground">Payment Progress</span>
                                <span className="font-medium text-foreground">{progressPercentage.toFixed(1)}%</span>
                              </div>
                              <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                                <div 
                                  className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-500"
                                  style={{ width: `${progressPercentage}%` }}
                                />
                              </div>
                              <div className="flex justify-between text-sm mt-2">
                                <span className="text-success">Paid: ₹{loan.totalPaid.toLocaleString()}</span>
                                <span className="text-destructive">Remaining: ₹{remainingAmount.toLocaleString()}</span>
                              </div>
                            </div>

                            <div className="flex gap-2 pt-2">
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="flex-1"
                                onClick={() => {
                                  setSelectedLoan(loan.id);
                                  setIsAddPaymentOpen(true);
                                }}
                              >
                                <Plus className="h-4 w-4 mr-1" />
                                Add Payment
                              </Button>
                              <Button variant="outline" size="sm" className="flex-1">
                                <Calendar className="h-4 w-4 mr-1" />
                                View Schedule
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => setIsAddLoanOpen(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create New Loan
                </Button>
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => setIsAddPaymentOpen(true)}
                >
                  <DollarSign className="h-4 w-4 mr-2" />
                  Record Payment
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Search className="h-4 w-4 mr-2" />
                  Search Loans
                </Button>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {loans.slice(0, 3).map((loan) => (
                    <div key={loan.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                      <div className="p-2 rounded-full bg-success/10">
                        <CheckCircle className="h-4 w-4 text-success" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{loan.borrowerName}</p>
                        <p className="text-xs text-muted-foreground">
                          Payment: ₹{loan.totalPaid.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Add Payment Dialog */}
      <Dialog open={isAddPaymentOpen} onOpenChange={setIsAddPaymentOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
            <DialogDescription>Add a payment for a loan</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="loanSelect">Select Loan</Label>
              <Select value={selectedLoan} onValueChange={setSelectedLoan}>
                <SelectTrigger id="loanSelect">
                  <SelectValue placeholder="Choose a loan" />
                </SelectTrigger>
                <SelectContent>
                  {loans.filter(l => l.status === "active").map((loan) => (
                    <SelectItem key={loan.id} value={loan.id}>
                      {loan.borrowerName} - ₹{loan.amount.toLocaleString()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="paymentAmount">Payment Amount (₹)</Label>
              <Input
                id="paymentAmount"
                type="number"
                placeholder="Enter payment amount"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
              />
            </div>
          </div>
          <Button onClick={handleAddPayment} className="w-full">Record Payment</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Index;
