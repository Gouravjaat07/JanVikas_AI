#!/usr/bin/env python3
"""
Test suite for 11 NEW JanVikas AI backend endpoints.
Does NOT test the 10 pre-existing endpoints (already passed 10/10).
"""
import requestsa
import json
import sys

BASE_URL = "https://codebase-organizer-3.preview.emergentagent.com/api"
TIMEOUT = 35  # Default timeout for most endpoints
KNOWLEDGE_GRAPH_TIMEOUT = 60  # Special timeout for knowledge-graph endpoint

def test_duplicate_check():
    """Test 1: POST /api/duplicate-check"""
    print("\n=== Test 1: POST /api/duplicate-check ===")
    try:
        payload = {
            "text": "Big potholes on SV Road",
            "location": {"address": "SV Road, Andheri West"}
        }
        response = requests.post(f"{BASE_URL}/duplicate-check", json=payload, timeout=TIMEOUT)
        print(f"Status: {response.status_code}")
        
        if response.status_code != 200:
            print(f"❌ FAIL: Expected 200, got {response.status_code}")
            print(f"Response: {response.text}")
            return False
        
        data = response.json()
        print(f"Response keys: {list(data.keys())}")
        
        # Verify response shape
        required_keys = ['duplicates', 'is_duplicate', 'verdict']
        for key in required_keys:
            if key not in data:
                print(f"❌ FAIL: Missing required key '{key}'")
                return False
        
        # Verify duplicates is array
        if not isinstance(data['duplicates'], list):
            print(f"❌ FAIL: 'duplicates' should be array")
            return False
        
        # Verify is_duplicate is boolean
        if not isinstance(data['is_duplicate'], bool):
            print(f"❌ FAIL: 'is_duplicate' should be boolean")
            return False
        
        print(f"✅ PASS: Duplicate check returned valid response")
        print(f"   - duplicates count: {len(data['duplicates'])}")
        print(f"   - is_duplicate: {data['is_duplicate']}")
        print(f"   - verdict: {data['verdict'][:100]}...")
        return True
        
    except Exception as e:
        print(f"❌ FAIL: Exception - {str(e)}")
        return False


def test_recommendations():
    """Test 2: GET /api/recommendations?constituency=North+Mumbai"""
    print("\n=== Test 2: GET /api/recommendations ===")
    try:
        response = requests.get(f"{BASE_URL}/recommendations?constituency=North+Mumbai", timeout=TIMEOUT)
        print(f"Status: {response.status_code}")
        
        if response.status_code != 200:
            print(f"❌ FAIL: Expected 200, got {response.status_code}")
            print(f"Response: {response.text}")
            return False
        
        data = response.json()
        print(f"Response keys: {list(data.keys())}")
        
        # Verify response shape
        if 'projects' not in data or 'summary' not in data:
            print(f"❌ FAIL: Missing 'projects' or 'summary' key")
            return False
        
        projects = data['projects']
        if not isinstance(projects, list):
            print(f"❌ FAIL: 'projects' should be array")
            return False
        
        if len(projects) < 4:
            print(f"❌ FAIL: Expected at least 4 projects, got {len(projects)}")
            return False
        
        # Verify first project has required fields
        if len(projects) > 0:
            p = projects[0]
            required_fields = ['name', 'category', 'est_cost_cr', 'beneficiaries', 'timeline_months', 
                             'impact_score', 'confidence', 'why', 'related_complaints_count']
            for field in required_fields:
                if field not in p:
                    print(f"❌ FAIL: Project missing field '{field}'")
                    return False
            
            # Verify impact_score is 0-100
            if not (0 <= p['impact_score'] <= 100):
                print(f"❌ FAIL: impact_score should be 0-100, got {p['impact_score']}")
                return False
            
            # Verify confidence is 0-1
            if not (0 <= p['confidence'] <= 1):
                print(f"❌ FAIL: confidence should be 0-1, got {p['confidence']}")
                return False
        
        print(f"✅ PASS: Recommendations returned {len(projects)} projects")
        print(f"   - First project: {projects[0]['name']}")
        print(f"   - Impact score: {projects[0]['impact_score']}")
        return True
        
    except Exception as e:
        print(f"❌ FAIL: Exception - {str(e)}")
        return False


def test_planner():
    """Test 3: POST /api/planner"""
    print("\n=== Test 3: POST /api/planner ===")
    try:
        payload = {
            "budget_cr": 150,
            "constituency": "North Mumbai",
            "priorities": {"urgency": 50, "population": 30, "cost_efficiency": 20}
        }
        response = requests.post(f"{BASE_URL}/planner", json=payload, timeout=TIMEOUT)
        print(f"Status: {response.status_code}")
        
        if response.status_code != 200:
            print(f"❌ FAIL: Expected 200, got {response.status_code}")
            print(f"Response: {response.text}")
            return False
        
        data = response.json()
        print(f"Response keys: {list(data.keys())}")
        
        # Verify response shape
        required_keys = ['allocations', 'health_score_delta', 'rationale', 'tradeoffs']
        for key in required_keys:
            if key not in data:
                print(f"❌ FAIL: Missing required key '{key}'")
                return False
        
        allocations = data['allocations']
        if not isinstance(allocations, list) or len(allocations) == 0:
            print(f"❌ FAIL: 'allocations' should be non-empty array")
            return False
        
        # Verify first allocation has required fields
        if len(allocations) > 0:
            a = allocations[0]
            required_fields = ['project', 'category', 'allocated_cr', 'pct', 'expected_impact', 'beneficiaries']
            for field in required_fields:
                if field not in a:
                    print(f"❌ FAIL: Allocation missing field '{field}'")
                    return False
        
        print(f"✅ PASS: Planner returned {len(allocations)} allocations")
        print(f"   - Health score delta: {data['health_score_delta']}")
        print(f"   - First allocation: {allocations[0]['project']} - ₹{allocations[0]['allocated_cr']} Cr")
        return True
        
    except Exception as e:
        print(f"❌ FAIL: Exception - {str(e)}")
        return False


def test_impact_prediction():
    """Test 4: POST /api/impact-prediction"""
    print("\n=== Test 4: POST /api/impact-prediction ===")
    try:
        payload = {
            "project": {
                "name": "PHC Upgrade",
                "cost_cr": 50,
                "timeline_months": 12,
                "description": "Modernise 20 PHCs",
                "category": "Healthcare"
            }
        }
        response = requests.post(f"{BASE_URL}/impact-prediction", json=payload, timeout=TIMEOUT)
        print(f"Status: {response.status_code}")
        
        if response.status_code != 200:
            print(f"❌ FAIL: Expected 200, got {response.status_code}")
            print(f"Response: {response.text}")
            return False
        
        data = response.json()
        print(f"Response keys: {list(data.keys())}")
        
        # Verify response shape
        required_keys = ['beneficiaries', 'economic_impact_cr', 'time_to_impact_months', 
                        'accessibility_score', 'env_score', 'risk_score', 'confidence', 'scenarios', 'kpis']
        for key in required_keys:
            if key not in data:
                print(f"❌ FAIL: Missing required key '{key}'")
                return False
        
        # Verify beneficiaries structure
        if 'count' not in data['beneficiaries'] or 'segments' not in data['beneficiaries']:
            print(f"❌ FAIL: beneficiaries should have 'count' and 'segments'")
            return False
        
        # Verify scenarios has 3 items
        if not isinstance(data['scenarios'], list) or len(data['scenarios']) != 3:
            print(f"❌ FAIL: scenarios should have 3 items, got {len(data['scenarios'])}")
            return False
        
        # Verify kpis is array
        if not isinstance(data['kpis'], list):
            print(f"❌ FAIL: kpis should be array")
            return False
        
        print(f"✅ PASS: Impact prediction returned valid response")
        print(f"   - Beneficiaries: {data['beneficiaries']['count']}")
        print(f"   - Economic impact: ₹{data['economic_impact_cr']} Cr")
        print(f"   - Scenarios: {len(data['scenarios'])}")
        return True
        
    except Exception as e:
        print(f"❌ FAIL: Exception - {str(e)}")
        return False


def test_dpr():
    """Test 5: POST /api/dpr"""
    print("\n=== Test 5: POST /api/dpr ===")
    try:
        payload = {
            "project_name": "Andheri Drainage Upgrade",
            "category": "Roads & Transport",
            "constituency": "North Mumbai",
            "budget_cr": 42
        }
        response = requests.post(f"{BASE_URL}/dpr", json=payload, timeout=TIMEOUT)
        print(f"Status: {response.status_code}")
        
        if response.status_code != 200:
            print(f"❌ FAIL: Expected 200, got {response.status_code}")
            print(f"Response: {response.text}")
            return False
        
        data = response.json()
        print(f"Response keys: {list(data.keys())}")
        
        # Verify response shape
        required_keys = ['title', 'executive_summary', 'background', 'objectives', 'scope', 
                        'beneficiaries', 'cost_breakdown', 'timeline', 'risks', 'compliance', 
                        'impact_kpis', 'recommendation']
        for key in required_keys:
            if key not in data:
                print(f"❌ FAIL: Missing required key '{key}'")
                return False
        
        # Verify objectives is non-empty array
        if not isinstance(data['objectives'], list) or len(data['objectives']) == 0:
            print(f"❌ FAIL: objectives should be non-empty array")
            return False
        
        # Verify cost_breakdown is non-empty array
        if not isinstance(data['cost_breakdown'], list) or len(data['cost_breakdown']) == 0:
            print(f"❌ FAIL: cost_breakdown should be non-empty array")
            return False
        
        # Verify timeline is non-empty array
        if not isinstance(data['timeline'], list) or len(data['timeline']) == 0:
            print(f"❌ FAIL: timeline should be non-empty array")
            return False
        
        print(f"✅ PASS: DPR generated successfully")
        print(f"   - Title: {data['title'][:80]}...")
        print(f"   - Objectives: {len(data['objectives'])}")
        print(f"   - Cost breakdown items: {len(data['cost_breakdown'])}")
        print(f"   - Timeline phases: {len(data['timeline'])}")
        return True
        
    except Exception as e:
        print(f"❌ FAIL: Exception - {str(e)}")
        return False


def test_document_analysis():
    """Test 6: POST /api/document-analysis"""
    print("\n=== Test 6: POST /api/document-analysis ===")
    try:
        payload = {
            "filename": "tender.pdf",
            "text": "Tender document for the construction of a new 4-lane highway between Mumbai and Pune. Total estimated budget: Rs 850 Cr. Timeline: 24 months starting Q1 2026. Contractor: L&T Ltd. Includes 4 toll plazas, 12 flyovers, and 3 underpasses. Risk: land acquisition delays possible. Compliance: NGT clearance required, EIA report submitted."
        }
        response = requests.post(f"{BASE_URL}/document-analysis", json=payload, timeout=TIMEOUT)
        print(f"Status: {response.status_code}")
        
        if response.status_code != 200:
            print(f"❌ FAIL: Expected 200, got {response.status_code}")
            print(f"Response: {response.text}")
            return False
        
        data = response.json()
        print(f"Response keys: {list(data.keys())}")
        
        # Verify response shape
        required_keys = ['doc_type', 'summary', 'budget_cr', 'budget_breakdown', 'timeline', 
                        'stakeholders', 'risks', 'red_flags', 'opportunities']
        for key in required_keys:
            if key not in data:
                print(f"❌ FAIL: Missing required key '{key}'")
                return False
        
        # Verify budget_cr is around 850 or null
        if data['budget_cr'] is not None:
            if not (800 <= data['budget_cr'] <= 900):
                print(f"⚠️  WARNING: budget_cr expected ~850, got {data['budget_cr']}")
        
        # Verify stakeholders includes L&T
        stakeholders_str = json.dumps(data['stakeholders']).lower()
        if 'l&t' not in stakeholders_str and 'l & t' not in stakeholders_str and 'larsen' not in stakeholders_str:
            print(f"⚠️  WARNING: stakeholders should include L&T")
        
        # Verify risks is array
        if not isinstance(data['risks'], list):
            print(f"❌ FAIL: risks should be array")
            return False
        
        print(f"✅ PASS: Document analysis completed")
        print(f"   - Doc type: {data['doc_type']}")
        print(f"   - Budget: ₹{data['budget_cr']} Cr")
        print(f"   - Stakeholders: {len(data['stakeholders'])}")
        print(f"   - Risks: {len(data['risks'])}")
        return True
        
    except Exception as e:
        print(f"❌ FAIL: Exception - {str(e)}")
        return False


def test_polls():
    """Test 7: Polls endpoints (4 in sequence)"""
    print("\n=== Test 7: Polls endpoints ===")
    
    # 7a: POST /api/polls/seed
    print("\n--- 7a: POST /api/polls/seed ---")
    try:
        response = requests.post(f"{BASE_URL}/polls/seed", timeout=TIMEOUT)
        print(f"Status: {response.status_code}")
        
        if response.status_code != 200:
            print(f"❌ FAIL: Expected 200, got {response.status_code}")
            return False
        
        data = response.json()
        print(f"Response: {data}")
        
        # Should return either {seeded: 3} or {ok: true, already: true}
        if 'seeded' not in data and 'already' not in data:
            print(f"❌ FAIL: Expected 'seeded' or 'already' key")
            return False
        
        print(f"✅ PASS: Polls seeded")
        
    except Exception as e:
        print(f"❌ FAIL: Exception - {str(e)}")
        return False
    
    # 7b: GET /api/polls
    print("\n--- 7b: GET /api/polls ---")
    try:
        response = requests.get(f"{BASE_URL}/polls", timeout=TIMEOUT)
        print(f"Status: {response.status_code}")
        
        if response.status_code != 200:
            print(f"❌ FAIL: Expected 200, got {response.status_code}")
            return False
        
        data = response.json()
        print(f"Response keys: {list(data.keys())}")
        
        if 'items' not in data:
            print(f"❌ FAIL: Missing 'items' key")
            return False
        
        if not isinstance(data['items'], list):
            print(f"❌ FAIL: 'items' should be array")
            return False
        
        if len(data['items']) < 3:
            print(f"❌ FAIL: Expected at least 3 polls after seed, got {len(data['items'])}")
            return False
        
        print(f"✅ PASS: Retrieved {len(data['items'])} polls")
        
    except Exception as e:
        print(f"❌ FAIL: Exception - {str(e)}")
        return False
    
    # 7c: POST /api/polls (create new poll)
    print("\n--- 7c: POST /api/polls (create) ---")
    poll_id = None
    option_id = None
    try:
        payload = {
            "question": "Test question?",
            "options": ["A", "B", "C"]
        }
        response = requests.post(f"{BASE_URL}/polls", json=payload, timeout=TIMEOUT)
        print(f"Status: {response.status_code}")
        
        if response.status_code != 200:
            print(f"❌ FAIL: Expected 200, got {response.status_code}")
            return False
        
        data = response.json()
        print(f"Response keys: {list(data.keys())}")
        
        # Verify response has id, question, options, total_votes
        required_keys = ['id', 'question', 'options', 'total_votes']
        for key in required_keys:
            if key not in data:
                print(f"❌ FAIL: Missing required key '{key}'")
                return False
        
        if data['total_votes'] != 0:
            print(f"❌ FAIL: New poll should have total_votes=0, got {data['total_votes']}")
            return False
        
        if len(data['options']) != 3:
            print(f"❌ FAIL: Expected 3 options, got {len(data['options'])}")
            return False
        
        # Save poll_id and first option_id for voting test
        poll_id = data['id']
        option_id = data['options'][0]['id']
        
        print(f"✅ PASS: Created poll with id {poll_id}")
        
    except Exception as e:
        print(f"❌ FAIL: Exception - {str(e)}")
        return False
    
    # 7d: POST /api/polls/{id}/vote
    print("\n--- 7d: POST /api/polls/{id}/vote ---")
    if not poll_id or not option_id:
        print(f"❌ FAIL: Cannot test voting without poll_id and option_id")
        return False
    
    try:
        payload = {"option_id": option_id}
        response = requests.post(f"{BASE_URL}/polls/{poll_id}/vote", json=payload, timeout=TIMEOUT)
        print(f"Status: {response.status_code}")
        
        if response.status_code != 200:
            print(f"❌ FAIL: Expected 200, got {response.status_code}")
            return False
        
        data = response.json()
        print(f"Response keys: {list(data.keys())}")
        
        # Verify total_votes incremented
        if data['total_votes'] != 1:
            print(f"❌ FAIL: Expected total_votes=1 after vote, got {data['total_votes']}")
            return False
        
        # Verify the chosen option's votes incremented
        voted_option = next((o for o in data['options'] if o['id'] == option_id), None)
        if not voted_option:
            print(f"❌ FAIL: Could not find voted option in response")
            return False
        
        if voted_option['votes'] != 1:
            print(f"❌ FAIL: Expected voted option to have 1 vote, got {voted_option['votes']}")
            return False
        
        print(f"✅ PASS: Vote recorded successfully")
        return True
        
    except Exception as e:
        print(f"❌ FAIL: Exception - {str(e)}")
        return False


def test_notifications():
    """Test 8: GET /api/notifications"""
    print("\n=== Test 8: GET /api/notifications ===")
    try:
        response = requests.get(f"{BASE_URL}/notifications", timeout=TIMEOUT)
        print(f"Status: {response.status_code}")
        
        if response.status_code != 200:
            print(f"❌ FAIL: Expected 200, got {response.status_code}")
            print(f"Response: {response.text}")
            return False
        
        data = response.json()
        print(f"Response keys: {list(data.keys())}")
        
        # Verify response shape
        if 'items' not in data or 'unread' not in data:
            print(f"❌ FAIL: Missing 'items' or 'unread' key")
            return False
        
        if not isinstance(data['items'], list):
            print(f"❌ FAIL: 'items' should be array")
            return False
        
        if not isinstance(data['unread'], (int, float)):
            print(f"❌ FAIL: 'unread' should be number")
            return False
        
        # Verify item structure if items exist
        if len(data['items']) > 0:
            item = data['items'][0]
            required_fields = ['id', 'kind', 'title', 'body', 'meta', 'at']
            for field in required_fields:
                if field not in item:
                    print(f"❌ FAIL: Notification item missing field '{field}'")
                    return False
        
        print(f"✅ PASS: Notifications retrieved")
        print(f"   - Items: {len(data['items'])}")
        print(f"   - Unread: {data['unread']}")
        return True
        
    except Exception as e:
        print(f"❌ FAIL: Exception - {str(e)}")
        return False


def test_knowledge_graph():
    """Test 9: GET /api/knowledge-graph (60s timeout)"""
    print("\n=== Test 9: GET /api/knowledge-graph ===")
    print("⚠️  NOTE: This endpoint can take up to 40s due to large LLM prompt")
    try:
        response = requests.get(f"{BASE_URL}/knowledge-graph", timeout=KNOWLEDGE_GRAPH_TIMEOUT)
        print(f"Status: {response.status_code}")
        
        if response.status_code != 200:
            print(f"❌ FAIL: Expected 200, got {response.status_code}")
            print(f"Response: {response.text}")
            return False
        
        data = response.json()
        print(f"Response keys: {list(data.keys())}")
        
        # Verify response shape
        required_keys = ['nodes', 'edges', 'insights']
        for key in required_keys:
            if key not in data:
                print(f"❌ FAIL: Missing required key '{key}'")
                return False
        
        if not isinstance(data['nodes'], list):
            print(f"❌ FAIL: 'nodes' should be array")
            return False
        
        if not isinstance(data['edges'], list):
            print(f"❌ FAIL: 'edges' should be array")
            return False
        
        # Verify nodes has at least 5 items
        if len(data['nodes']) < 5:
            print(f"❌ FAIL: Expected at least 5 nodes, got {len(data['nodes'])}")
            return False
        
        # Verify edges is non-empty
        if len(data['edges']) == 0:
            print(f"❌ FAIL: edges array should be non-empty")
            return False
        
        # Verify node structure
        if len(data['nodes']) > 0:
            node = data['nodes'][0]
            required_fields = ['id', 'label', 'type', 'size']
            for field in required_fields:
                if field not in node:
                    print(f"❌ FAIL: Node missing field '{field}'")
                    return False
        
        # Verify edge structure
        if len(data['edges']) > 0:
            edge = data['edges'][0]
            required_fields = ['source', 'target', 'relation', 'weight']
            for field in required_fields:
                if field not in edge:
                    print(f"❌ FAIL: Edge missing field '{field}'")
                    return False
        
        print(f"✅ PASS: Knowledge graph generated")
        print(f"   - Nodes: {len(data['nodes'])}")
        print(f"   - Edges: {len(data['edges'])}")
        print(f"   - Insights: {len(data['insights'])}")
        return True
        
    except Exception as e:
        print(f"❌ FAIL: Exception - {str(e)}")
        return False


def test_gap_analysis():
    """Test 10: GET /api/gap-analysis?constituency=North+Mumbai"""
    print("\n=== Test 10: GET /api/gap-analysis ===")
    try:
        response = requests.get(f"{BASE_URL}/gap-analysis?constituency=North+Mumbai", timeout=TIMEOUT)
        print(f"Status: {response.status_code}")
        
        if response.status_code != 200:
            print(f"❌ FAIL: Expected 200, got {response.status_code}")
            print(f"Response: {response.text}")
            return False
        
        data = response.json()
        print(f"Response keys: {list(data.keys())}")
        
        # Verify response shape
        required_keys = ['gaps', 'overall_grade', 'summary']
        for key in required_keys:
            if key not in data:
                print(f"❌ FAIL: Missing required key '{key}'")
                return False
        
        if not isinstance(data['gaps'], list):
            print(f"❌ FAIL: 'gaps' should be array")
            return False
        
        # Verify at least 4 gaps returned
        if len(data['gaps']) < 4:
            print(f"❌ FAIL: Expected at least 4 gaps, got {len(data['gaps'])}")
            return False
        
        # Verify overall_grade is valid
        valid_grades = ['A', 'B', 'C', 'D', 'F']
        if data['overall_grade'] not in valid_grades:
            print(f"❌ FAIL: overall_grade should be A/B/C/D/F, got {data['overall_grade']}")
            return False
        
        # Verify gap structure
        if len(data['gaps']) > 0:
            gap = data['gaps'][0]
            required_fields = ['sector', 'benchmark', 'current', 'gap_pct', 'severity', 'recommendation', 'est_investment_cr']
            for field in required_fields:
                if field not in gap:
                    print(f"❌ FAIL: Gap missing field '{field}'")
                    return False
            
            # Verify severity is valid
            valid_severities = ['high', 'medium', 'low']
            if gap['severity'] not in valid_severities:
                print(f"❌ FAIL: severity should be high/medium/low, got {gap['severity']}")
                return False
        
        print(f"✅ PASS: Gap analysis completed")
        print(f"   - Gaps: {len(data['gaps'])}")
        print(f"   - Overall grade: {data['overall_grade']}")
        return True
        
    except Exception as e:
        print(f"❌ FAIL: Exception - {str(e)}")
        return False


def test_heatmap():
    """Test 11: GET /api/heatmap"""
    print("\n=== Test 11: GET /api/heatmap ===")
    try:
        response = requests.get(f"{BASE_URL}/heatmap", timeout=TIMEOUT)
        print(f"Status: {response.status_code}")
        
        if response.status_code != 200:
            print(f"❌ FAIL: Expected 200, got {response.status_code}")
            print(f"Response: {response.text}")
            return False
        
        data = response.json()
        print(f"Response keys: {list(data.keys())}")
        
        # Verify response shape
        required_keys = ['points', 'cells', 'count']
        for key in required_keys:
            if key not in data:
                print(f"❌ FAIL: Missing required key '{key}'")
                return False
        
        if not isinstance(data['points'], list):
            print(f"❌ FAIL: 'points' should be array")
            return False
        
        if not isinstance(data['cells'], list):
            print(f"❌ FAIL: 'cells' should be array")
            return False
        
        # Verify count > 0
        if data['count'] <= 0:
            print(f"❌ FAIL: count should be > 0, got {data['count']}")
            return False
        
        # Verify points array non-empty
        if len(data['points']) == 0:
            print(f"❌ FAIL: points array should be non-empty")
            return False
        
        # Verify point structure and coordinates
        if len(data['points']) > 0:
            point = data['points'][0]
            required_fields = ['id', 'x', 'y', 'urgency', 'category', 'summary', 'address', 'status']
            for field in required_fields:
                if field not in point:
                    print(f"❌ FAIL: Point missing field '{field}'")
                    return False
            
            # Verify x, y are numbers within 0-100 range
            if not isinstance(point['x'], (int, float)) or not (0 <= point['x'] <= 100):
                print(f"❌ FAIL: x should be number 0-100, got {point['x']}")
                return False
            
            if not isinstance(point['y'], (int, float)) or not (0 <= point['y'] <= 100):
                print(f"❌ FAIL: y should be number 0-100, got {point['y']}")
                return False
        
        print(f"✅ PASS: Heatmap data retrieved")
        print(f"   - Points: {len(data['points'])}")
        print(f"   - Cells: {len(data['cells'])}")
        print(f"   - Count: {data['count']}")
        return True
        
    except Exception as e:
        print(f"❌ FAIL: Exception - {str(e)}")
        return False


def main():
    print("=" * 80)
    print("JanVikas AI - Testing 11 NEW Backend Endpoints")
    print("=" * 80)
    print(f"Base URL: {BASE_URL}")
    print("NOTE: NOT testing the 10 pre-existing endpoints (already passed 10/10)")
    print("=" * 80)
    
    tests = [
        ("1. POST /api/duplicate-check", test_duplicate_check),
        ("2. GET /api/recommendations", test_recommendations),
        ("3. POST /api/planner", test_planner),
        ("4. POST /api/impact-prediction", test_impact_prediction),
        ("5. POST /api/dpr", test_dpr),
        ("6. POST /api/document-analysis", test_document_analysis),
        ("7. Polls endpoints (4 tests)", test_polls),
        ("8. GET /api/notifications", test_notifications),
        ("9. GET /api/knowledge-graph", test_knowledge_graph),
        ("10. GET /api/gap-analysis", test_gap_analysis),
        ("11. GET /api/heatmap", test_heatmap),
    ]
    
    results = []
    for name, test_func in tests:
        try:
            result = test_func()
            results.append((name, result))
        except Exception as e:
            print(f"\n❌ CRITICAL ERROR in {name}: {str(e)}")
            results.append((name, False))
    
    # Summary
    print("\n" + "=" * 80)
    print("TEST SUMMARY")
    print("=" * 80)
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} - {name}")
    
    print("=" * 80)
    print(f"TOTAL: {passed}/{total} tests passed")
    print("=" * 80)
    
    if passed == total:
        print("🎉 ALL 11 NEW ENDPOINTS WORKING!")
        sys.exit(0)
    else:
        print(f"⚠️  {total - passed} endpoint(s) failed")
        sys.exit(1)


if __name__ == "__main__":
    main()
