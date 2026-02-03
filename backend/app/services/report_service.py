import io
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from datetime import datetime

class ReportService:
    @staticmethod
    def generate_financial_pdf(assessment_data: dict, industry: str):
        """
        Generates a professional PDF report for the financial assessment.
        """
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter)
        styles = getSampleStyleSheet()
        elements = []

        # Title
        elements.append(Paragraph(f"Financial Health Assessment Report", styles['Title']))
        elements.append(Paragraph(f"Industry: {industry}", styles['Normal']))
        elements.append(Paragraph(f"Date: {datetime.now().strftime('%Y-%m-%d %H:%M')}", styles['Normal']))
        elements.append(Spacer(1, 20))

        # Core Metrics Summary
        elements.append(Paragraph("1. Executive Summary", styles['Heading2']))
        elements.append(Paragraph(f"Overall Score: <b>{assessment_data['score']}/100</b>", styles['Normal']))
        elements.append(Paragraph(f"Risk Level: <b>{assessment_data['risk_level']}</b>", styles['Normal']))
        elements.append(Paragraph(assessment_data['risk_explanation'], styles['Normal']))
        elements.append(Spacer(1, 12))

        # Financial Metrics Table
        elements.append(Paragraph("2. Key Financial Metrics", styles['Heading2']))
        metrics = assessment_data['metrics']
        data = [
            ["Metric", "Value", "Notes"],
            ["Total Revenue", f"${metrics['revenue']:,.2f}", ""],
            ["Net Profit", f"${metrics['net_profit']:,.2f}", ""],
            ["Profit Margin", f"{metrics['net_profit_margin']*100:.1f}%", ""],
            ["Current Ratio", f"{metrics['current_ratio']:.2f}", "Liquidity"]
        ]
        
        t = Table(data, colWidths=[150, 150, 200])
        t.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.cadetblue),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
            ('GRID', (0,0), (-1,-1), 0.5, colors.grey)
        ]))
        elements.append(t)
        elements.append(Spacer(1, 20))

        # Advanced Insights
        elements.append(Paragraph("3. Advanced Insights", styles['Heading2']))
        wc = assessment_data.get('working_capital_optimization', {})
        elements.append(Paragraph(f"Working Capital Status: {wc.get('status', 'N/A')}", styles['Normal']))
        for rec in wc.get('recommendations', []):
            elements.append(Paragraph(f"• {rec}", styles['Normal']))
        
        elements.append(Spacer(1, 10))
        
        tax = assessment_data.get('tax_compliance_check', {})
        elements.append(Paragraph(f"Compliance Check: {tax.get('compliance_status', 'N/A')}", styles['Normal']))
        elements.append(Paragraph(f"Est. GST Liability: ${tax.get('estimated_tax_liability', {}).get('gst', 0):,.2f}", styles['Normal']))
        
        elements.append(Spacer(1, 20))

        # AI Recommendations
        elements.append(Paragraph("4. AI Strategic Recommendations", styles['Heading2']))
        ai_insights = assessment_data.get('ai_insights', {})
        for action in ai_insights.get('actions', []):
            elements.append(Paragraph(f"• {action}", styles['Normal']))

        # Build PDF
        doc.build(elements)
        buffer.seek(0)
        return buffer
