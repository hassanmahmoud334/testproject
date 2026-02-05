"""
Quick test script to verify API connectivity and functionality
"""
import os
import sys
import json
import urllib.request
import urllib.error

# Configuration
BASE_URL = "http://172.105.22.242:5000"
API_KEY = "sGL1GiLkFIY3X7HggZLwlFbE9DLfY5g9a3lm-5H68qo"

def make_request(method, endpoint, data=None):
    """Make an HTTP request to the external API"""
    url = f"{BASE_URL}{endpoint}"
    headers = {
        'Content-Type': 'application/json',
        'X-API-Key': API_KEY,
    }
    
    try:
        if method == 'POST':
            req_data = json.dumps(data).encode('utf-8')
            req = urllib.request.Request(url, data=req_data, headers=headers, method=method)
        else:  # GET
            req = urllib.request.Request(url, headers=headers, method=method)
        
        with urllib.request.urlopen(req, timeout=10) as response:
            response_data = response.read().decode('utf-8')
            return True, json.loads(response_data)
            
    except urllib.error.HTTPError as e:
        return False, f"HTTP {e.code}: {e.reason}"
    except Exception as e:
        return False, str(e)

def test_health():
    """Test health endpoint"""
    print("\n=== Testing Health Check ===")
    success, response = make_request('GET', '/health')
    if success:
        print(f"✓ Health check passed: {response}")
        return True
    else:
        print(f"✗ Health check failed: {response}")
        return False

def test_get_user_info():
    """Test get user info endpoint"""
    print("\n=== Testing Get User Info ===")
    success, response = make_request('GET', '/api/user/info')
    if success:
        print(f"✓ User info retrieved: {json.dumps(response, indent=2)}")
        return True
    else:
        print(f"✗ Get user info failed: {response}")
        return False

def test_add_usage():
    """Test add usage endpoint"""
    print("\n=== Testing Add Usage ===")
    data = {'usage': 42.5}
    success, response = make_request('POST', '/api/user/actions', data)
    if success:
        print(f"✓ Usage recorded: {json.dumps(response, indent=2)}")
        return True
    else:
        print(f"✗ Add usage failed: {response}")
        return False

def test_get_usage_history():
    """Test get usage history endpoint"""
    print("\n=== Testing Get Usage History ===")
    success, response = make_request('GET', '/api/user/actions')
    if success:
        print(f"✓ Usage history retrieved ({len(response)} records)")
        if response:
            print(f"  Sample: {json.dumps(response[0], indent=2)}")
        return True
    else:
        print(f"✗ Get usage history failed: {response}")
        return False

if __name__ == "__main__":
    print("=" * 50)
    print("CYPIENTA API TEST SUITE")
    print("=" * 50)
    
    results = {
        'Health': test_health(),
        'User Info': test_get_user_info(),
        'Add Usage': test_add_usage(),
        'Usage History': test_get_usage_history(),
    }
    
    print("\n" + "=" * 50)
    print("TEST SUMMARY")
    print("=" * 50)
    for test_name, passed in results.items():
        status = "✓ PASSED" if passed else "✗ FAILED"
        print(f"{test_name}: {status}")
    
    all_passed = all(results.values())
    print("\n" + ("All tests passed!" if all_passed else "Some tests failed!"))
    
    sys.exit(0 if all_passed else 1)
