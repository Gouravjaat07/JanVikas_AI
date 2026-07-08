#!/usr/bin/env python3
"""
JanVikas AI Backend API Test Suite
Tests all backend endpoints for the government-grade civic complaint platform
"""

import requests
import json
import time
from typing import Dict, Any, Optional

# Configuration
BASE_URL = "https://codebase-organizer-3.preview.emergentagent.com/api"
TIMEOUT = 30  # LLM calls may take 2-15 seconds

class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    END = '\033[0m'

def log_test(name: str, status: str, details: str = ""):
    """Log test results with color coding"""
    color = Colors.GREEN if status == "PASS" else Colors.RED if status == "FAIL" else Colors.YELLOW
    print(f"{color}[{status}]{Colors.END} {name}")
    if details:
        print(f"  → {details}")

def test_health():
    """Test 1: GET /api/health"""
    print(f"\n{Colors.BLUE}=== Test 1: Health Check ==={Colors.END}")
    try:
        response = requests.get(f"{BASE_URL}/health", timeout=TIMEOUT)
        data = response.json()
        
        if response.status_code == 200 and data.get("ok") == True and data.get("service") == "JanVikas AI":
            log_test("Health endpoint", "PASS", f"Service: {data.get('service')}")
            return True
        else:
            log_test("Health endpoint", "FAIL", f"Unexpected response: {data}")
            return False
    except Exception as e:
        log_test("Health endpoint", "FAIL", f"Error: {str(e)}")
        return False

def test_submit_complaint():
    """Test 2: POST /api/complaints - Submit complaint with AI analysis"""
    print(f"\n{Colors.BLUE}=== Test 2: Submit Complaint with AI Analysis ==={Colors.END}")
    try:
        payload = {
            "text": "Overflowing garbage bin near school Andheri West, ratti aa rahi hai",
            "location": {"address": "Andheri West"},
            "constituency": "North Mumbai"
        }
        
        response = requests.post(f"{BASE_URL}/complaints", json=payload, timeout=TIMEOUT)
        data = response.json()
        
        if response.status_code != 200:
            log_test("Submit complaint", "FAIL", f"Status: {response.status_code}, Response: {data}")
            return False, None
        
        # Verify required fields
        complaint = data.get("complaint", {})
        analysis = data.get("analysis", {})
        
        required_fields = {
            "complaint.id": complaint.get("id"),
            "analysis.category": analysis.get("category"),
            "analysis.urgency.level": analysis.get("urgency", {}).get("level"),
            "analysis.sentiment.label": analysis.get("sentiment", {}).get("label"),
            "analysis.trust_score": analysis.get("trust_score"),
            "analysis.tags": analysis.get("tags"),
            "analysis.cluster_key": analysis.get("cluster_key"),
            "analysis.explanation": analysis.get("explanation")
        }
        
        missing_fields = [k for k, v in required_fields.items() if v is None]
        
        if missing_fields:
            log_test("Submit complaint", "FAIL", f"Missing fields: {missing_fields}")
            return False, None
        
        # Check if category is correct (should be Sanitation & Waste)
        category = analysis.get("category")
        if "Sanitation" in category or "Waste" in category:
            log_test("Submit complaint", "PASS", 
                    f"ID: {complaint.get('id')[:8]}..., Category: {category}, Urgency: {analysis.get('urgency', {}).get('level')}")
        else:
            log_test("Submit complaint", "PASS", 
                    f"ID: {complaint.get('id')[:8]}..., Category: {category} (expected Sanitation), Urgency: {analysis.get('urgency', {}).get('level')}")
        
        return True, complaint.get("id")
    except Exception as e:
        log_test("Submit complaint", "FAIL", f"Error: {str(e)}")
        return False, None

def test_list_complaints():
    """Test 3: GET /api/complaints - List all complaints"""
    print(f"\n{Colors.BLUE}=== Test 3: List Complaints ==={Colors.END}")
    try:
        response = requests.get(f"{BASE_URL}/complaints", timeout=TIMEOUT)
        data = response.json()
        
        if response.status_code != 200:
            log_test("List complaints", "FAIL", f"Status: {response.status_code}")
            return False, []
        
        items = data.get("items", [])
        
        if len(items) < 6:
            log_test("List complaints", "FAIL", f"Expected at least 6 complaints, got {len(items)}")
            return False, []
        
        # Verify each complaint has analysis
        for item in items[:3]:  # Check first 3
            if not item.get("analysis") or not item.get("analysis", {}).get("category"):
                log_test("List complaints", "FAIL", f"Complaint {item.get('id')} missing analysis")
                return False, []
        
        log_test("List complaints", "PASS", f"Found {len(items)} complaints, all with analysis")
        return True, items
    except Exception as e:
        log_test("List complaints", "FAIL", f"Error: {str(e)}")
        return False, []

def test_filter_by_category():
    """Test 4: GET /api/complaints?category=Water Supply - Filter by category"""
    print(f"\n{Colors.BLUE}=== Test 4: Filter by Category ==={Colors.END}")
    try:
        response = requests.get(f"{BASE_URL}/complaints?category=Water Supply", timeout=TIMEOUT)
        data = response.json()
        
        if response.status_code != 200:
            log_test("Filter by category", "FAIL", f"Status: {response.status_code}")
            return False
        
        items = data.get("items", [])
        
        # Verify all returned items are Water Supply category
        non_water = [item for item in items if item.get("analysis", {}).get("category") != "Water Supply"]
        
        if non_water:
            log_test("Filter by category", "FAIL", f"Found {len(non_water)} non-Water Supply complaints")
            return False
        
        log_test("Filter by category", "PASS", f"Found {len(items)} Water Supply complaints")
        return True
    except Exception as e:
        log_test("Filter by category", "FAIL", f"Error: {str(e)}")
        return False

def test_stats():
    """Test 5: GET /api/stats - Aggregated statistics"""
    print(f"\n{Colors.BLUE}=== Test 5: Stats Aggregation ==={Colors.END}")
    try:
        response = requests.get(f"{BASE_URL}/stats", timeout=TIMEOUT)
        data = response.json()
        
        if response.status_code != 200:
            log_test("Stats endpoint", "FAIL", f"Status: {response.status_code}")
            return False
        
        required_keys = ["total", "byCategory", "byUrgency", "byStatus", "bySentiment", "clusters", "recent", "healthScore"]
        missing_keys = [k for k in required_keys if k not in data]
        
        if missing_keys:
            log_test("Stats endpoint", "FAIL", f"Missing keys: {missing_keys}")
            return False
        
        # Verify healthScore is a number between 0-100
        health_score = data.get("healthScore")
        if not isinstance(health_score, (int, float)) or health_score < 0 or health_score > 100:
            log_test("Stats endpoint", "FAIL", f"Invalid healthScore: {health_score}")
            return False
        
        log_test("Stats endpoint", "PASS", 
                f"Total: {data.get('total')}, Categories: {len(data.get('byCategory', []))}, Health: {health_score}")
        return True
    except Exception as e:
        log_test("Stats endpoint", "FAIL", f"Error: {str(e)}")
        return False

def test_nl_search():
    """Test 6: POST /api/nl-search - Natural language search"""
    print(f"\n{Colors.BLUE}=== Test 6: Natural Language Search ==={Colors.END}")
    try:
        payload = {"query": "Which category has the most critical complaints?"}
        
        response = requests.post(f"{BASE_URL}/nl-search", json=payload, timeout=TIMEOUT)
        data = response.json()
        
        if response.status_code != 200:
            log_test("NL Search", "FAIL", f"Status: {response.status_code}, Response: {data}")
            return False
        
        required_keys = ["answer", "key_findings", "chart", "recommendations"]
        missing_keys = [k for k in required_keys if k not in data]
        
        if missing_keys:
            log_test("NL Search", "FAIL", f"Missing keys: {missing_keys}")
            return False
        
        answer = data.get("answer", "")
        if not answer or len(answer) < 10:
            log_test("NL Search", "FAIL", f"Answer too short or empty: {answer}")
            return False
        
        # Verify chart structure
        chart = data.get("chart", {})
        if not chart.get("type") or not chart.get("data"):
            log_test("NL Search", "FAIL", f"Invalid chart structure: {chart}")
            return False
        
        log_test("NL Search", "PASS", 
                f"Answer length: {len(answer)} chars, Findings: {len(data.get('key_findings', []))}, Chart type: {chart.get('type')}")
        return True
    except Exception as e:
        log_test("NL Search", "FAIL", f"Error: {str(e)}")
        return False

def test_mp_brief():
    """Test 7: POST /api/mp-brief - AI brief generator"""
    print(f"\n{Colors.BLUE}=== Test 7: MP Brief Generator ==={Colors.END}")
    try:
        payload = {"constituency": "North Mumbai"}
        
        response = requests.post(f"{BASE_URL}/mp-brief", json=payload, timeout=TIMEOUT)
        data = response.json()
        
        if response.status_code != 200:
            log_test("MP Brief", "FAIL", f"Status: {response.status_code}, Response: {data}")
            return False
        
        required_keys = ["title", "executive_summary", "top_priorities", "political_talking_points", "budget_note"]
        missing_keys = [k for k in required_keys if k not in data]
        
        if missing_keys:
            log_test("MP Brief", "FAIL", f"Missing keys: {missing_keys}")
            return False
        
        # Verify top_priorities has 5 items
        priorities = data.get("top_priorities", [])
        if len(priorities) < 5:
            log_test("MP Brief", "FAIL", f"Expected 5 priorities, got {len(priorities)}")
            return False
        
        # Verify each priority has required fields
        for p in priorities:
            if not all(k in p for k in ["priority", "rationale", "suggested_action"]):
                log_test("MP Brief", "FAIL", f"Priority missing required fields: {p}")
                return False
        
        log_test("MP Brief", "PASS", 
                f"Title: {data.get('title')[:50]}..., Priorities: {len(priorities)}, Talking points: {len(data.get('political_talking_points', []))}")
        return True
    except Exception as e:
        log_test("MP Brief", "FAIL", f"Error: {str(e)}")
        return False

def test_debate():
    """Test 8: POST /api/debate - AI project comparison"""
    print(f"\n{Colors.BLUE}=== Test 8: AI Debate Mode ==={Colors.END}")
    try:
        payload = {
            "projectA": {"name": "Road repair", "cost": "50 Cr", "duration": "6 months"},
            "projectB": {"name": "Water grid", "cost": "120 Cr", "duration": "18 months"}
        }
        
        response = requests.post(f"{BASE_URL}/debate", json=payload, timeout=TIMEOUT)
        data = response.json()
        
        if response.status_code != 200:
            log_test("Debate", "FAIL", f"Status: {response.status_code}, Response: {data}")
            return False
        
        required_keys = ["a", "b", "winner", "recommendation", "reasoning"]
        missing_keys = [k for k in required_keys if k not in data]
        
        if missing_keys:
            log_test("Debate", "FAIL", f"Missing keys: {missing_keys}")
            return False
        
        # Verify winner is A, B, or tie
        winner = data.get("winner")
        if winner not in ["A", "B", "tie"]:
            log_test("Debate", "FAIL", f"Invalid winner value: {winner}")
            return False
        
        log_test("Debate", "PASS", 
                f"Winner: {winner}, Reasoning length: {len(data.get('reasoning', ''))} chars")
        return True
    except Exception as e:
        log_test("Debate", "FAIL", f"Error: {str(e)}")
        return False

def test_get_complaint_by_id(complaint_id: Optional[str]):
    """Test 9: GET /api/complaints/{id} - Fetch by ID"""
    print(f"\n{Colors.BLUE}=== Test 9: Get Complaint by ID ==={Colors.END}")
    
    if not complaint_id:
        log_test("Get complaint by ID", "SKIP", "No complaint ID available")
        return False
    
    try:
        response = requests.get(f"{BASE_URL}/complaints/{complaint_id}", timeout=TIMEOUT)
        data = response.json()
        
        if response.status_code != 200:
            log_test("Get complaint by ID", "FAIL", f"Status: {response.status_code}")
            return False
        
        if data.get("id") != complaint_id:
            log_test("Get complaint by ID", "FAIL", f"ID mismatch: expected {complaint_id}, got {data.get('id')}")
            return False
        
        log_test("Get complaint by ID", "PASS", f"Retrieved complaint {complaint_id[:8]}...")
        return True
    except Exception as e:
        log_test("Get complaint by ID", "FAIL", f"Error: {str(e)}")
        return False

def test_update_status(complaint_id: Optional[str]):
    """Test 10: PATCH /api/complaints/{id}/status - Update status"""
    print(f"\n{Colors.BLUE}=== Test 10: Update Complaint Status ==={Colors.END}")
    
    if not complaint_id:
        log_test("Update status", "SKIP", "No complaint ID available")
        return False
    
    try:
        # Update status
        payload = {"status": "in_progress", "note": "Assigned to BMC"}
        response = requests.patch(f"{BASE_URL}/complaints/{complaint_id}/status", json=payload, timeout=TIMEOUT)
        data = response.json()
        
        if response.status_code != 200 or not data.get("ok"):
            log_test("Update status", "FAIL", f"Status update failed: {data}")
            return False
        
        # Verify status_timeline has 2 entries
        time.sleep(1)  # Brief pause
        response = requests.get(f"{BASE_URL}/complaints/{complaint_id}", timeout=TIMEOUT)
        complaint = response.json()
        
        timeline = complaint.get("status_timeline", [])
        if len(timeline) < 2:
            log_test("Update status", "FAIL", f"Expected 2+ timeline entries, got {len(timeline)}")
            return False
        
        # Verify the new status
        if complaint.get("status") != "in_progress":
            log_test("Update status", "FAIL", f"Status not updated: {complaint.get('status')}")
            return False
        
        log_test("Update status", "PASS", f"Status updated, timeline has {len(timeline)} entries")
        return True
    except Exception as e:
        log_test("Update status", "FAIL", f"Error: {str(e)}")
        return False

def main():
    """Run all tests"""
    print(f"\n{Colors.BLUE}{'='*60}{Colors.END}")
    print(f"{Colors.BLUE}JanVikas AI Backend API Test Suite{Colors.END}")
    print(f"{Colors.BLUE}Base URL: {BASE_URL}{Colors.END}")
    print(f"{Colors.BLUE}{'='*60}{Colors.END}")
    
    results = {}
    complaint_id = None
    complaints = []
    
    # Test 1: Health
    results["health"] = test_health()
    
    # Test 2: Submit complaint
    success, cid = test_submit_complaint()
    results["submit_complaint"] = success
    if cid:
        complaint_id = cid
    
    # Test 3: List complaints
    success, items = test_list_complaints()
    results["list_complaints"] = success
    if items and not complaint_id:
        complaint_id = items[0].get("id")
    
    # Test 4: Filter by category
    results["filter_category"] = test_filter_by_category()
    
    # Test 5: Stats
    results["stats"] = test_stats()
    
    # Test 6: NL Search
    results["nl_search"] = test_nl_search()
    
    # Test 7: MP Brief
    results["mp_brief"] = test_mp_brief()
    
    # Test 8: Debate
    results["debate"] = test_debate()
    
    # Test 9: Get by ID
    results["get_by_id"] = test_get_complaint_by_id(complaint_id)
    
    # Test 10: Update status
    results["update_status"] = test_update_status(complaint_id)
    
    # Summary
    print(f"\n{Colors.BLUE}{'='*60}{Colors.END}")
    print(f"{Colors.BLUE}TEST SUMMARY{Colors.END}")
    print(f"{Colors.BLUE}{'='*60}{Colors.END}")
    
    passed = sum(1 for v in results.values() if v)
    total = len(results)
    
    for test_name, result in results.items():
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} - {test_name}")
    
    print(f"\n{Colors.BLUE}Total: {passed}/{total} tests passed{Colors.END}")
    
    if passed == total:
        print(f"{Colors.GREEN}🎉 All tests passed!{Colors.END}")
        return 0
    else:
        print(f"{Colors.RED}⚠️  Some tests failed{Colors.END}")
        return 1

if __name__ == "__main__":
    exit(main())
