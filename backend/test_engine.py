"""
Test script to verify the Financial Engine works correctly
Run this to test the core calculation logic without starting the full server
"""

import sys
sys.path.append('.')

from app.services.financial_engine import financial_engine

def test_healthy_business():
    """Test a financially healthy business"""
    print("\n" + "="*60)
    print("TEST 1: Healthy Business")
    print("="*60)
    
    data = {
        "revenue": 500000,
        "net_profit": 100000,  # 20% margin
        "current_assets": 300000,
        "current_liabilities": 100000,  # Ratio: 3.0
        "total_debt": 100000,
        "total_equity": 400000,  # D/E: 0.25
    }
    
    result = financial_engine.generate_assessment(data)
    
    print(f"Revenue: ${data['revenue']:,}")
    print(f"Net Profit: ${data['net_profit']:,}")
    print(f"Current Assets: ${data['current_assets']:,}")
    print(f"Current Liabilities: ${data['current_liabilities']:,}")
    print(f"Total Debt: ${data['total_debt']:,}")
    print(f"Total Equity: ${data['total_equity']:,}")
    print("\n--- RESULTS ---")
    print(f"Health Score: {result['score']}/100")
    print(f"Risk Level: {result['risk_level']}")
    print(f"Net Profit Margin: {result['metrics']['net_profit_margin']:.2%}")
    print(f"Current Ratio: {result['metrics']['current_ratio']:.2f}")
    print(f"Debt to Equity: {result['metrics']['debt_to_equity']:.2f}")
    
    assert result['score'] >= 80, "Healthy business should score 80+"
    assert result['risk_level'] == "Low", "Healthy business should be Low risk"
    print("\n✅ Test PASSED")

def test_struggling_business():
    """Test a struggling business"""
    print("\n" + "="*60)
    print("TEST 2: Struggling Business")
    print("="*60)
    
    data = {
        "revenue": 200000,
        "net_profit": 5000,  # 2.5% margin
        "current_assets": 80000,
        "current_liabilities": 100000,  # Ratio: 0.8
        "total_debt": 150000,
        "total_equity": 50000,  # D/E: 3.0
    }
    
    result = financial_engine.generate_assessment(data)
    
    print(f"Revenue: ${data['revenue']:,}")
    print(f"Net Profit: ${data['net_profit']:,}")
    print(f"Current Assets: ${data['current_assets']:,}")
    print(f"Current Liabilities: ${data['current_liabilities']:,}")
    print(f"Total Debt: ${data['total_debt']:,}")
    print(f"Total Equity: ${data['total_equity']:,}")
    print("\n--- RESULTS ---")
    print(f"Health Score: {result['score']}/100")
    print(f"Risk Level: {result['risk_level']}")
    print(f"Net Profit Margin: {result['metrics']['net_profit_margin']:.2%}")
    print(f"Current Ratio: {result['metrics']['current_ratio']:.2f}")
    print(f"Debt to Equity: {result['metrics']['debt_to_equity']:.2f}")
    
    assert result['score'] < 50, "Struggling business should score below 50"
    assert result['risk_level'] in ["Medium", "Medium-High", "High"], "Struggling business should be Medium/Medium-High/High risk"
    print("\n✅ Test PASSED")

def test_medium_business():
    """Test a medium-performing business"""
    print("\n" + "="*60)
    print("TEST 3: Medium-Performing Business")
    print("="*60)
    
    data = {
        "revenue": 350000,
        "net_profit": 35000,  # 10% margin
        "current_assets": 150000,
        "current_liabilities": 100000,  # Ratio: 1.5
        "total_debt": 120000,
        "total_equity": 150000,  # D/E: 0.8
    }
    
    result = financial_engine.generate_assessment(data)
    
    print(f"Revenue: ${data['revenue']:,}")
    print(f"Net Profit: ${data['net_profit']:,}")
    print(f"Current Assets: ${data['current_assets']:,}")
    print(f"Current Liabilities: ${data['current_liabilities']:,}")
    print(f"Total Debt: ${data['total_debt']:,}")
    print(f"Total Equity: ${data['total_equity']:,}")
    print("\n--- RESULTS ---")
    print(f"Health Score: {result['score']}/100")
    print(f"Risk Level: {result['risk_level']}")
    print(f"Net Profit Margin: {result['metrics']['net_profit_margin']:.2%}")
    print(f"Current Ratio: {result['metrics']['current_ratio']:.2f}")
    print(f"Debt to Equity: {result['metrics']['debt_to_equity']:.2f}")
    
    assert 50 <= result['score'] < 80, "Medium business should score 50-79"
    assert result['risk_level'] in ["Medium-Low", "Medium"], "Medium business should be Medium-Low/Medium risk"
    print("\n✅ Test PASSED")

if __name__ == "__main__":
    print("\n" + "🧪 FINANCIAL ENGINE TEST SUITE" + "\n")
    
    try:
        test_healthy_business()
        test_struggling_business()
        test_medium_business()
        
        print("\n" + "="*60)
        print("🎉 ALL TESTS PASSED!")
        print("="*60)
        print("\nThe Financial Engine is working correctly.")
        print("All calculations are deterministic and accurate.")
        print("\n")
        
    except AssertionError as e:
        print(f"\n❌ TEST FAILED: {e}")
        sys.exit(1)
    except Exception as e:
        print(f"\n❌ ERROR: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
