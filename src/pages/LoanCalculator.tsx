import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Calculator, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const LoanCalculator = () => {
  const [loanAmount, setLoanAmount] = useState<number | "">(""); // No default
  const [loanTerm] = useState(1);
  const [monthlyPayment, setMonthlyPayment] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);
  const [totalInterest, setTotalInterest] = useState(0);

  // Calculate loan details only when input is valid
  useEffect(() => {
    const amount = Number(loanAmount);
    if (!amount || isNaN(amount) || amount > 10000) {
      setMonthlyPayment(0);
      setTotalAmount(0);
      setTotalInterest(0);
      return;
    }

    const monthlyInterestRate = 0.38; // 38% per month
    const compoundAmount = amount * Math.pow(1 + monthlyInterestRate, loanTerm);
    const calculatedMonthlyPayment = compoundAmount / loanTerm;
    const calculatedTotalInterest = compoundAmount - amount;

    setTotalAmount(compoundAmount);
    setMonthlyPayment(calculatedMonthlyPayment);
    setTotalInterest(calculatedTotalInterest);
  }, [loanAmount, loanTerm]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-ZA", {
      style: "currency",
      currency: "ZAR",
      minimumFractionDigits: 2,
    }).format(amount);

  return (
    <div className="min-h-screen flex flex-col bg-black">
      <Navbar />

      <div className="flex-grow container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <Link
              to="/"
              className="inline-flex items-center text-primary hover:text-primary/80 mb-6"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Link>
            <h1 className="text-4xl font-bold text-primary mb-4">
              <Calculator className="inline mr-3 h-8 w-8" />
              Loan Calculator
            </h1>
            <p className="text-gray-300 text-lg">
              Calculate your loan repayments easily
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Calculator Form */}
            <Card className="bg-gray-900 border-primary/30">
              <CardHeader>
                <CardTitle className="text-primary">Loan Details</CardTitle>
                <CardDescription className="text-gray-400">
                  Enter your desired loan amount (From R500 up to R10,000)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                {/* Loan Amount */}
                <div className="space-y-4">
                  <Label className="text-gray-300 text-lg">
                    Loan Amount:{" "}
                    {loanAmount ? formatCurrency(Number(loanAmount)) : "—"}
                  </Label>
                  <Input
                    type="number"
                    value={loanAmount}
                    onChange={(e) => {
                      const value = Number(e.target.value);
                      if (e.target.value === "") {
                        setLoanAmount("");
                      } else if (value <= 10000) {
                        setLoanAmount(value);
                      } else {
                        setLoanAmount(10000);
                      }
                    }}
                    max={10000}
                    className="mt-2"
                    placeholder="Enter any amount up to R10,000"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Results */}
            <Card className="bg-gray-900 border-primary/30">
              <CardHeader>
                <CardTitle className="text-primary">Loan Summary</CardTitle>
                <CardDescription className="text-gray-400">
                  Your calculated loan breakdown
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4">
                  <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                    <div className="text-sm text-gray-400 mb-1">
                      Monthly Payment
                    </div>
                    <div className="text-2xl font-bold text-primary">
                      {loanAmount ? formatCurrency(monthlyPayment) : "—"}
                    </div>
                  </div>

                  <div className="bg-gray-800 rounded-lg p-4">
                    <div className="text-sm text-gray-400 mb-1">
                      Total Amount to Pay
                    </div>
                    <div className="text-xl font-semibold text-white">
                      {loanAmount ? formatCurrency(totalAmount) : "—"}
                    </div>
                  </div>

                  <div className="bg-gray-800 rounded-lg p-4">
                    <div className="text-sm text-gray-400 mb-1">
                      Total Interest
                    </div>
                    <div className="text-xl font-semibold text-orange-400">
                      {loanAmount ? formatCurrency(totalInterest) : "—"}
                    </div>
                  </div>

                  <div className="bg-gray-800 rounded-lg p-4">
                    <div className="text-sm text-gray-400 mb-1">
                      Principal Amount
                    </div>
                    <div className="text-xl font-semibold text-green-400">
                      {loanAmount ? formatCurrency(Number(loanAmount)) : "—"}
                    </div>
                  </div>
                </div>

                {/* Payment Schedule */}
                {loanAmount && (
                  <div className="border-t border-gray-700 pt-6">
                    <h3 className="text-lg font-semibold text-white mb-4">
                      Payment Schedule
                    </h3>
                    <div className="space-y-2">
                      {Array.from({ length: loanTerm }, (_, i) => (
                        <div
                          key={i}
                          className="flex justify-between items-center py-2 border-b border-gray-800"
                        >
                          <span className="text-gray-400">Month {i + 1}</span>
                          <span className="text-white font-medium">
                            {formatCurrency(monthlyPayment)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <Button
                  className="w-full bg-primary hover:bg-primary/90 text-black py-3"
                  disabled={!loanAmount || Number(loanAmount) > 10000}
                >
                  Apply for This Loan
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Disclaimer */}
          <div className="mt-12 bg-gray-900 border border-gray-700 rounded-lg p-6">
            <h3 className="text-primary font-semibold mb-3">
              Important Information
            </h3>
            <ul className="text-gray-400 text-sm space-y-2">
              <li>
                • Actual loan terms may vary based on creditworthiness and other
                factors
              </li>
              <li>
                • All loans are subject to approval and our terms and conditions
              </li>
              <li>• Interest is calculated monthly and compounded</li>
              <li>
                • Contact us for personalized loan options and detailed terms
              </li>
            </ul>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default LoanCalculator;

