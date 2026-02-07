import requests
import sys
import json
from datetime import datetime

class MindMeldAPITester:
    def __init__(self, base_url="https://social-skills-ai-2.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.session_id = None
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
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=30)

            success = response.status_code == expected_status
            
            if success:
                self.log_test(name, True)
                try:
                    return True, response.json()
                except:
                    return True, response.text
            else:
                self.log_test(name, False, f"Expected {expected_status}, got {response.status_code}. Response: {response.text[:200]}")
                return False, {}

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test API health"""
        success, response = self.run_test("API Health Check", "GET", "", 200)
        return success

    def test_register(self):
        """Test user registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        test_user_data = {
            "email": f"test_user_{timestamp}@example.com",
            "password": "TestPass123!",
            "name": f"Test User {timestamp}"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=test_user_data
        )
        
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response['user']['id']
            return True
        return False

    def test_login(self):
        """Test user login with existing credentials"""
        if not self.user_id:
            return False
            
        # Use the same credentials from registration
        timestamp = datetime.now().strftime('%H%M%S')
        login_data = {
            "email": f"test_user_{timestamp}@example.com",
            "password": "TestPass123!"
        }
        
        success, response = self.run_test(
            "User Login",
            "POST", 
            "auth/login",
            200,
            data=login_data
        )
        
        if success and 'token' in response:
            self.token = response['token']
            return True
        return False

    def test_get_me(self):
        """Test get current user"""
        success, response = self.run_test(
            "Get Current User",
            "GET",
            "auth/me",
            200
        )
        return success

    def test_start_training_session(self, module_type="social"):
        """Test starting a training session"""
        success, response = self.run_test(
            f"Start {module_type.title()} Training Session",
            "POST",
            "training/start",
            200,
            data={"module_type": module_type}
        )
        
        if success and 'id' in response:
            self.session_id = response['id']
            return True
        return False

    def test_get_scenarios(self, module_type="social"):
        """Test getting scenarios for a module"""
        success, response = self.run_test(
            f"Get {module_type.title()} Scenarios",
            "GET",
            f"training/scenarios/{module_type}",
            200
        )
        return success

    def test_chat_training(self):
        """Test chat functionality"""
        if not self.session_id:
            return False
            
        success, response = self.run_test(
            "Training Chat",
            "POST",
            "training/chat",
            200,
            data={
                "session_id": self.session_id,
                "message": "Hello, I'm ready to practice!"
            }
        )
        return success

    def test_end_training_session(self):
        """Test ending a training session"""
        if not self.session_id:
            return False
            
        success, response = self.run_test(
            "End Training Session",
            "POST",
            f"training/end/{self.session_id}",
            200
        )
        return success

    def test_progress_stats(self):
        """Test getting progress stats"""
        success, response = self.run_test(
            "Get Progress Stats",
            "GET",
            "progress/stats",
            200
        )
        return success

    def test_daily_challenges(self):
        """Test getting daily challenges"""
        success, response = self.run_test(
            "Get Daily Challenges",
            "GET",
            "challenges/daily",
            200
        )
        return success

    def test_achievements(self):
        """Test getting achievements"""
        success, response = self.run_test(
            "Get Achievements",
            "GET",
            "achievements",
            200
        )
        return success

    def run_all_tests(self):
        """Run comprehensive API tests"""
        print("🚀 Starting MindMeld AI API Tests...")
        print(f"Testing against: {self.base_url}")
        print("=" * 50)

        # Basic health check
        if not self.test_health_check():
            print("❌ API is not responding. Stopping tests.")
            return False

        # Authentication tests
        if not self.test_register():
            print("❌ Registration failed. Stopping tests.")
            return False

        if not self.test_get_me():
            print("❌ Get user info failed.")

        # Training module tests
        modules = ["social", "cognitive", "conversation"]
        for module in modules:
            self.test_get_scenarios(module)
            if self.test_start_training_session(module):
                self.test_chat_training()
                self.test_end_training_session()

        # Progress and gamification tests
        self.test_progress_stats()
        self.test_daily_challenges()
        self.test_achievements()

        # Print summary
        print("\n" + "=" * 50)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return True
        else:
            print("⚠️  Some tests failed. Check logs above.")
            failed_tests = [r for r in self.test_results if not r['success']]
            print("\nFailed tests:")
            for test in failed_tests:
                print(f"  - {test['test']}: {test['details']}")
            return False

def main():
    tester = MindMeldAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())