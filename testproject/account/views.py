from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_exempt
import json
import random
from datetime import datetime, timedelta
from .services import add_usage, get_usage_history, get_user_info


def dashboard(request):
    """Render the main dashboard page"""
    try:
        user_info = get_user_info()
    except Exception as e:
        user_info = {'error': str(e)}
    
    context = {
        'user_info': user_info,
    }
    return render(request, 'dashboard.html', context)


@require_http_methods(["POST"])
@csrf_exempt
def simulate_usage(request):
    """
    Handle simulate usage button - generates random usage value and sends to API
    """
    try:
        # Generate random usage value between 0 and 100
        usage_value = round(random.uniform(0, 100), 2)
        
        # Call API to add usage
        result = add_usage(usage_value)
        
        return JsonResponse({
            'success': True,
            'data': result,
            'message': f'Usage {usage_value} recorded successfully'
        }, status=201)
    except Exception as e:
        return JsonResponse({
            'success': False,
            'error': str(e)
        }, status=500)


@require_http_methods(["GET"])
def fetch_usage_data(request):
    """
    Fetch usage data with optional date filtering
    
    Query Parameters:
        - start_date: YYYY-MM-DD or ISO format
        - end_date: YYYY-MM-DD or ISO format
        - timeframe: shortcut for common time ranges (15m, 30m, 1h, 3h, 12h, 1d, 7d)
    """
    try:
        start_date = request.GET.get('start_date')
        end_date = request.GET.get('end_date')
        timeframe = request.GET.get('timeframe')
        
        # Handle timeframe shortcuts
        if timeframe:
            now = datetime.utcnow()
            timeframe_map = {
                '15m': now - timedelta(minutes=15),
                '30m': now - timedelta(minutes=30),
                '1h': now - timedelta(hours=1),
                '3h': now - timedelta(hours=3),
                '12h': now - timedelta(hours=12),
                '1d': now - timedelta(days=1),
                '7d': now - timedelta(days=7),
            }
            
            if timeframe in timeframe_map:
                start_date = timeframe_map[timeframe].isoformat()
                end_date = now.isoformat()
        
        # Call API to get usage history
        usage_data = get_usage_history(start_date, end_date)
        
        return JsonResponse({
            'success': True,
            'data': usage_data,
        })
    except Exception as e:
        return JsonResponse({
            'success': False,
            'error': str(e)
        }, status=500)
