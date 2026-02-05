import json
import urllib.request
import urllib.error
from datetime import datetime
from django.conf import settings
from django.utils.dateparse import parse_datetime


class CypientaAPIClient:
    """Client for interacting with the Cypienta Interview API"""

    def __init__(self):
        self.base_url = settings.EXTERNAL_API_BASE_URL
        self.api_key = settings.EXTERNAL_API_KEY

    def _make_request(self, method, endpoint, data=None, params=None):
        """Make a request to the external API"""
        url = f"{self.base_url}{endpoint}"
        
        # Add query parameters if provided
        if params:
            query_string = '&'.join([f"{k}={v}" for k, v in params.items()])
            url = f"{url}?{query_string}"
        
        headers = {
            'Content-Type': 'application/json',
            'X-API-Key': self.api_key,
        }
        
        try:
            if method == 'POST':
                req_data = json.dumps(data).encode('utf-8')
                req = urllib.request.Request(url, data=req_data, headers=headers, method=method)
            else:  # GET
                req = urllib.request.Request(url, headers=headers, method=method)
            
            with urllib.request.urlopen(req, timeout=10) as response:
                response_data = response.read().decode('utf-8')
                return json.loads(response_data)
                
        except urllib.error.HTTPError as e:
            response_data = e.read().decode('utf-8')
            error_info = json.loads(response_data) if response_data else {}
            raise Exception(f"API request failed (HTTP {e.code}): {error_info.get('error', str(e))}")
        except Exception as e:
            raise Exception(f"API request failed: {str(e)}")

    def health_check(self):
        """Check API health"""
        return self._make_request('GET', '/health')

    def add_usage(self, usage_value):
        """
        Add a usage record to the API
        
        Args:
            usage_value (float): The usage value to record
            
        Returns:
            dict: Response containing usage_id, usage, and timestamp
        """
        data = {'usage': usage_value}
        return self._make_request('POST', '/api/user/actions', data=data)

    def get_usage_history(self, start_date=None, end_date=None):
        """
        Get usage history from the API
        
        Args:
            start_date (str, optional): Start date in YYYY-MM-DD or ISO format
            end_date (str, optional): End date in YYYY-MM-DD or ISO format
            
        Returns:
            list: List of usage records with usage_id, usage, and timestamp
        """
        params = {}
        if start_date:
            params['start_date'] = start_date
        if end_date:
            params['end_date'] = end_date
        
        return self._make_request('GET', '/api/user/actions', params=params)

    def get_user_info(self):
        """
        Get user information from the API
        
        Returns:
            dict: User info containing user_id, name, and created_at
        """
        return self._make_request('GET', '/api/user/info')


def add_usage(usage_value):
    """Wrapper function to add usage via API"""
    client = CypientaAPIClient()
    return client.add_usage(usage_value)


def get_usage_history(start_date=None, end_date=None):
    """Wrapper function to get usage history via API"""
    client = CypientaAPIClient()
    return client.get_usage_history(start_date, end_date)


def get_user_info():
    """Wrapper function to get user info via API"""
    client = CypientaAPIClient()
    return client.get_user_info()
