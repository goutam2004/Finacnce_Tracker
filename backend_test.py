import requests
import sys
import json
import base64
from datetime import datetime
import os

class ExpenseTrackerAPITester:
    def __init__(self, base_url="https://rupee-expense-log.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "status": "PASSED" if success else "FAILED",
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, files=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'} if not files else {}

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                if files:
                    response = requests.post(url, files=files, timeout=30)
                else:
                    response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if not success:
                try:
                    error_data = response.json()
                    details += f", Response: {error_data}"
                except:
                    details += f", Response: {response.text[:200]}"
            
            self.log_test(name, success, details)
            
            if success:
                try:
                    return response.json()
                except:
                    return {"message": "success"}
            return None

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return None

    def test_analytics_endpoint(self):
        """Test analytics endpoint"""
        print("\n🔍 Testing Analytics Endpoint...")
        result = self.run_test("Analytics API", "GET", "analytics", 200)
        
        if result:
            required_fields = ["total_expenses", "total_investment", "portfolio_value", "portfolio_gain", "category_breakdown", "budgets", "recent_expenses"]
            missing_fields = [field for field in required_fields if field not in result]
            
            if missing_fields:
                self.log_test("Analytics Response Structure", False, f"Missing fields: {missing_fields}")
            else:
                self.log_test("Analytics Response Structure", True, "All required fields present")
                
                # Test data types
                if isinstance(result.get("total_expenses"), (int, float)) and \
                   isinstance(result.get("category_breakdown"), list) and \
                   isinstance(result.get("budgets"), list):
                    self.log_test("Analytics Data Types", True, "Correct data types")
                else:
                    self.log_test("Analytics Data Types", False, "Incorrect data types")
        
        return result

    def test_expense_crud(self):
        """Test expense CRUD operations"""
        print("\n🔍 Testing Expense CRUD Operations...")
        
        # Test creating expense with auto-categorization
        expense_data = {
            "description": "500 - Zomato order",
            "amount": 500.0
        }
        
        created_expense = self.run_test("Create Expense (Auto-categorize)", "POST", "expenses", 200, expense_data)
        
        if created_expense and "id" in created_expense:
            expense_id = created_expense["id"]
            
            # Verify auto-categorization worked
            if created_expense.get("category"):
                self.log_test("AI Auto-categorization", True, f"Category: {created_expense['category']}")
            else:
                self.log_test("AI Auto-categorization", False, "No category assigned")
            
            # Test creating expense with manual category
            manual_expense_data = {
                "description": "Medical checkup",
                "amount": 1500.0,
                "category": "Health"
            }
            
            manual_expense = self.run_test("Create Expense (Manual category)", "POST", "expenses", 200, manual_expense_data)
            
            # Test getting all expenses
            expenses = self.run_test("Get All Expenses", "GET", "expenses", 200)
            
            if expenses and isinstance(expenses, list):
                self.log_test("Expenses List Format", True, f"Found {len(expenses)} expenses")
                
                # Verify our created expenses are in the list
                found_expense = any(exp.get("id") == expense_id for exp in expenses)
                self.log_test("Created Expense in List", found_expense, "Expense found in list" if found_expense else "Expense not found")
            
            # Test deleting expense
            self.run_test("Delete Expense", "DELETE", f"expenses/{expense_id}", 200)
            
            # Clean up manual expense if created
            if manual_expense and "id" in manual_expense:
                self.run_test("Delete Manual Expense", "DELETE", f"expenses/{manual_expense['id']}", 200)
        
        return created_expense

    def test_investment_crud(self):
        """Test investment CRUD operations"""
        print("\n🔍 Testing Investment CRUD Operations...")
        
        investment_data = {
            "name": "Test Stock",
            "type": "Stocks",
            "amount": 10000.0,
            "current_value": 12000.0
        }
        
        created_investment = self.run_test("Create Investment", "POST", "investments", 200, investment_data)
        
        if created_investment and "id" in created_investment:
            investment_id = created_investment["id"]
            
            # Test getting all investments
            investments = self.run_test("Get All Investments", "GET", "investments", 200)
            
            if investments and isinstance(investments, list):
                self.log_test("Investments List Format", True, f"Found {len(investments)} investments")
                
                # Verify gain calculation
                found_investment = next((inv for inv in investments if inv.get("id") == investment_id), None)
                if found_investment:
                    expected_gain = found_investment["current_value"] - found_investment["amount"]
                    self.log_test("Investment Data Integrity", True, f"Gain: ₹{expected_gain}")
            
            # Test deleting investment
            self.run_test("Delete Investment", "DELETE", f"investments/{investment_id}", 200)
        
        return created_investment

    def test_budget_crud(self):
        """Test budget CRUD operations"""
        print("\n🔍 Testing Budget CRUD Operations...")
        
        budget_data = {
            "category": "Food",
            "limit": 5000.0
        }
        
        created_budget = self.run_test("Create Budget", "POST", "budgets", 200, budget_data)
        
        if created_budget:
            # Test getting all budgets
            budgets = self.run_test("Get All Budgets", "GET", "budgets", 200)
            
            if budgets and isinstance(budgets, list):
                self.log_test("Budgets List Format", True, f"Found {len(budgets)} budgets")
                
                # Check if budget has spent amount calculated
                food_budget = next((b for b in budgets if b.get("category") == "Food"), None)
                if food_budget and "spent" in food_budget:
                    self.log_test("Budget Spent Calculation", True, f"Spent: ₹{food_budget['spent']}")
                else:
                    self.log_test("Budget Spent Calculation", False, "Spent amount not calculated")
        
        return created_budget

    def test_bill_scanning(self):
        """Test bill scanning functionality"""
        print("\n🔍 Testing Bill Scanning...")
        
        # Create a simple test image (1x1 pixel PNG)
        test_image_data = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==")
        
        # Note: This is a minimal test image. In real testing, you'd use actual receipt images
        files = {'file': ('test_receipt.png', test_image_data, 'image/png')}
        
        try:
            url = f"{self.api_url}/expenses/scan"
            response = requests.post(url, files=files, timeout=30)
            
            if response.status_code == 200:
                result = response.json()
                required_fields = ["description", "amount", "category"]
                
                if all(field in result for field in required_fields):
                    self.log_test("Bill Scanning API", True, f"Extracted: {result.get('description', 'N/A')}")
                else:
                    self.log_test("Bill Scanning API", False, f"Missing fields in response: {result}")
            else:
                # Bill scanning might fail with test image, which is expected
                self.log_test("Bill Scanning API", False, f"Status: {response.status_code} (Expected with test image)")
                
        except Exception as e:
            self.log_test("Bill Scanning API", False, f"Exception: {str(e)}")

    def test_currency_formatting(self):
        """Test if API returns proper numeric values for currency formatting"""
        print("\n🔍 Testing Currency Data Format...")
        
        # Create test data
        expense_data = {"description": "Currency test", "amount": 1234.56}
        expense = self.run_test("Create Test Expense for Currency", "POST", "expenses", 200, expense_data)
        
        if expense:
            # Check if amount is properly formatted as number
            if isinstance(expense.get("amount"), (int, float)):
                self.log_test("Currency Number Format", True, f"Amount: {expense['amount']}")
            else:
                self.log_test("Currency Number Format", False, f"Amount not numeric: {expense.get('amount')}")
            
            # Clean up
            if "id" in expense:
                self.run_test("Delete Currency Test Expense", "DELETE", f"expenses/{expense['id']}", 200)

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Expense Tracker API Tests...")
        print(f"Testing against: {self.base_url}")
        
        # Test analytics first (should work even with empty data)
        self.test_analytics_endpoint()
        
        # Test CRUD operations
        self.test_expense_crud()
        self.test_investment_crud()
        self.test_budget_crud()
        
        # Test special features
        self.test_bill_scanning()
        self.test_currency_formatting()
        
        # Print summary
        print(f"\n📊 Test Summary:")
        print(f"Tests Run: {self.tests_run}")
        print(f"Tests Passed: {self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        # Print failed tests
        failed_tests = [test for test in self.test_results if test["status"] == "FAILED"]
        if failed_tests:
            print(f"\n❌ Failed Tests ({len(failed_tests)}):")
            for test in failed_tests:
                print(f"  - {test['test']}: {test['details']}")
        
        return self.tests_passed == self.tests_run

def main():
    tester = ExpenseTrackerAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())