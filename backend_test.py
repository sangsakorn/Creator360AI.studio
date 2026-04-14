#!/usr/bin/env python3
import requests
import sys
import json
from datetime import datetime

class AIVideoStudioTester:
    def __init__(self, base_url="https://c476f416-6a0f-408d-8d45-368f63d7c53f.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def run_test(self, name, method, endpoint, expected_status, data=None, timeout=30):
        """Run a single API test"""
        url = f"{self.base_url}{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=timeout)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=timeout)

            success = response.status_code == expected_status
            response_data = {}
            
            try:
                response_data = response.json()
            except:
                response_data = {"raw_response": response.text}

            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                if response_data:
                    print(f"   Response keys: {list(response_data.keys())}")
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")

            self.test_results.append({
                "test_name": name,
                "endpoint": endpoint,
                "method": method,
                "expected_status": expected_status,
                "actual_status": response.status_code,
                "success": success,
                "response_data": response_data
            })

            return success, response_data

        except requests.exceptions.Timeout:
            print(f"❌ Failed - Request timeout after {timeout}s")
            self.test_results.append({
                "test_name": name,
                "endpoint": endpoint,
                "method": method,
                "expected_status": expected_status,
                "actual_status": "TIMEOUT",
                "success": False,
                "error": "Request timeout"
            })
            return False, {}
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.test_results.append({
                "test_name": name,
                "endpoint": endpoint,
                "method": method,
                "expected_status": expected_status,
                "actual_status": "ERROR",
                "success": False,
                "error": str(e)
            })
            return False, {}

    def test_health_endpoint(self):
        """Test health endpoint - should return status ok with gemini_configured and comet_configured both true"""
        success, response = self.run_test(
            "Health Check",
            "GET",
            "/api/health",
            200
        )
        if success:
            if response.get('status') == 'ok':
                print(f"   ✅ Status: {response.get('status')}")
            else:
                print(f"   ❌ Status not 'ok': {response.get('status')}")
                
            if response.get('gemini_configured'):
                print(f"   ✅ Gemini configured: {response.get('gemini_configured')}")
            else:
                print(f"   ❌ Gemini not configured: {response.get('gemini_configured')}")
                
            if response.get('comet_configured'):
                print(f"   ✅ CometAPI configured: {response.get('comet_configured')}")
            else:
                print(f"   ❌ CometAPI not configured: {response.get('comet_configured')}")
        return success

    def test_smart_analyze(self):
        """Test smart analyze endpoint"""
        test_data = {
            "content": "This is a sample video script about a new smartphone product.",
            "instruction": "Make this more engaging and professional"
        }
        success, response = self.run_test(
            "Smart Analyze",
            "POST",
            "/api/smart/analyze",
            200,
            data=test_data,
            timeout=60
        )
        if success and 'result' in response:
            print(f"   ✅ Analysis result received (length: {len(response['result'])} chars)")
        return success

    def test_csv_parsing(self):
        """Test CSV parsing endpoint"""
        sample_csv = """id,name,price,salesVolume,storeName,commissionRate,commissionAmount,productLink,offerLink
prod-1,iPhone 15 Pro,999,1500,Apple Store,5%,49.95,https://apple.com/iphone,https://apple.com/iphone
prod-2,Samsung Galaxy S24,899,1200,Samsung Store,4%,35.96,https://samsung.com/galaxy,https://samsung.com/galaxy"""
        
        test_data = {"csv_text": sample_csv}
        success, response = self.run_test(
            "CSV Parsing",
            "POST",
            "/api/parse/csv",
            200,
            data=test_data
        )
        if success and 'products' in response:
            products = response['products']
            print(f"   ✅ Parsed {len(products)} products")
            if len(products) > 0:
                print(f"   ✅ First product: {products[0].get('name', 'Unknown')}")
        return success

    def test_content_analysis(self):
        """Test content analysis endpoint"""
        test_data = {
            "prompt": "Create a story about a robot discovering friendship in a futuristic city",
            "mode": "STORY"
        }
        success, response = self.run_test(
            "Content Analysis",
            "POST",
            "/api/analyze/content",
            200,
            data=test_data,
            timeout=60
        )
        if success:
            if 'name' in response:
                print(f"   ✅ Project name: {response['name']}")
            if 'scenes' in response:
                print(f"   ✅ Generated {len(response['scenes'])} scenes")
        return success

    def test_image_generation(self):
        """Test image generation endpoint (may take longer)"""
        test_data = {
            "prompt": "A professional product photo of a smartphone, clean studio lighting",
            "size": "1024x1024"
        }
        success, response = self.run_test(
            "Image Generation",
            "POST",
            "/api/generate/image",
            200,
            data=test_data,
            timeout=120
        )
        if success and 'url' in response:
            if response['url']:
                print(f"   ✅ Image URL received: {response['url'][:50]}...")
            else:
                print(f"   ❌ Empty image URL")
        return success

    def run_all_tests(self):
        """Run all backend tests"""
        print("🚀 Starting AI Video Studio Backend Tests")
        print(f"📍 Base URL: {self.base_url}")
        print("=" * 60)

        # Test health endpoint first
        self.test_health_endpoint()
        
        # Test core API endpoints
        self.test_smart_analyze()
        self.test_csv_parsing()
        self.test_content_analysis()
        
        # Test image generation (may be slower)
        print("\n⚠️  Testing image generation (may take 30-60 seconds)...")
        self.test_image_generation()

        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("❌ Some tests failed. Check the details above.")
            return 1

def main():
    tester = AIVideoStudioTester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())