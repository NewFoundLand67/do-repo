"""
Test script for Halum AI Service
Run this after starting the AI service to verify it's working
"""

import requests
import json

BASE_URL = "http://127.0.0.1:8000"

def test_health_check():
    """Test the health check endpoint"""
    print("🔍 Testing health check...")
    response = requests.get(f"{BASE_URL}/status")
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    return response.status_code == 200

def test_root():
    """Test the root endpoint"""
    print("\n🔍 Testing root endpoint...")
    response = requests.get(f"{BASE_URL}/")
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    return response.status_code == 200

def main():
    print("=" * 50)
    print("Halum AI Service Test Suite")
    print("=" * 50)
    
    try:
        # Test root
        if not test_root():
            print("❌ Root endpoint test failed")
            return
        
        # Test health check
        if not test_health_check():
            print("❌ Health check test failed")
            return
        
        print("\n✅ All tests passed!")
        print("\n📝 Next steps:")
        print("1. Test single photo analysis with: POST /analyze/single")
        print("2. Test batch analysis with: POST /analyze/batch")
        
    except requests.exceptions.ConnectionError:
        print("❌ Could not connect to AI service")
        print("Make sure the service is running: python ai-service.py")
    except Exception as e:
        print(f"❌ Test failed with error: {e}")

if __name__ == "__main__":
    main()
