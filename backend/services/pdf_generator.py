from reportlab.lib.pagesizes import letter, A4
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.pdfgen import canvas
from datetime import datetime
import os

def generate_session_report(session_data, filename="interview_report.pdf"):
    """
    Generate a professional PDF report for a practice session
    
    Args:
        session_data: Dictionary with session details
        filename: Output filename
    
    Returns:
        Path to generated PDF
    """
    
    # Create PDF
    pdf_path = f"backend/reports/{filename}"
    os.makedirs("backend/reports", exist_ok=True)
    
    doc = SimpleDocTemplate(pdf_path, pagesize=letter)
    story = []
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#1e40af'),
        spaceAfter=30,
        alignment=TA_CENTER
    )
    
    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=16,
        textColor=colors.HexColor('#1e40af'),
        spaceAfter=12,
        spaceBefore=12
    )
    
    # Title
    title = Paragraph("AI Interview Coach - Practice Report", title_style)
    story.append(title)
    
    # Date
    date_text = Paragraph(
        f"<para align=center><i>Generated on {datetime.now().strftime('%B %d, %Y at %I:%M %p')}</i></para>",
        styles['Normal']
    )
    story.append(date_text)
    story.append(Spacer(1, 0.3*inch))
    
    # Overall Score Box
    score = session_data.get('overall_score', 0)
    score_color = (
        colors.HexColor('#10b981') if score >= 85 else
        colors.HexColor('#3b82f6') if score >= 70 else
        colors.HexColor('#f59e0b') if score >= 55 else
        colors.HexColor('#ef4444')
    )
    
    score_table = Table(
        [[Paragraph(f"<para align=center fontSize=48><b>{score}</b></para>", styles['Normal'])],
         [Paragraph(f"<para align=center fontSize=18>{session_data.get('score_category', 'N/A')}</para>", styles['Normal'])]],
        colWidths=[6*inch]
    )
    score_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), score_color),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.white),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
        ('TOPPADDING', (0, 0), (-1, -1), 12),
    ]))
    story.append(score_table)
    story.append(Spacer(1, 0.3*inch))
    
    # Question Section
    story.append(Paragraph("Interview Question", heading_style))
    question_text = session_data.get('question_text', 'N/A')
    story.append(Paragraph(question_text, styles['Normal']))
    story.append(Spacer(1, 0.2*inch))
    
    # Category Badge
    category = session_data.get('question_category', 'general').capitalize()
    category_para = Paragraph(
        f'<para><font color="#3b82f6"><b>Category:</b></font> {category}</para>',
        styles['Normal']
    )
    story.append(category_para)
    story.append(Spacer(1, 0.3*inch))
    
    # Score Breakdown
    story.append(Paragraph("Score Breakdown", heading_style))
    
    score_data = [
        ['Category', 'Score', 'Max'],
        ['Content', str(session_data.get('content_score', 0)), '25'],
        ['Structure', str(session_data.get('structure_score', 0)), '25'],
        ['Clarity', str(session_data.get('clarity_score', 0)), '25'],
        ['Delivery', str(session_data.get('delivery_score', 0)), '25'],
    ]
    
    score_breakdown_table = Table(score_data, colWidths=[2.5*inch, 1.5*inch, 1.5*inch])
    score_breakdown_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1e40af')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 12),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
        ('GRID', (0, 0), (-1, -1), 1, colors.black)
    ]))
    story.append(score_breakdown_table)
    story.append(Spacer(1, 0.3*inch))
    
    # Your Answer
    story.append(Paragraph("Your Answer", heading_style))
    transcript = session_data.get('transcript', 'No transcript available')
    answer_para = Paragraph(transcript, styles['Normal'])
    story.append(answer_para)
    story.append(Spacer(1, 0.3*inch))
    
    # Speech Metrics
    story.append(Paragraph("Speech Metrics", heading_style))
    
    metrics_data = [
        ['Metric', 'Your Performance', 'Ideal Range'],
        ['Words Per Minute', str(round(session_data.get('words_per_minute', 0))), '120-150'],
        ['Filler Words', str(session_data.get('total_fillers', 0)), '< 5'],
        ['Filler Percentage', f"{session_data.get('filler_percentage', 0)}%", '< 3%'],
    ]
    
    metrics_table = Table(metrics_data, colWidths=[2*inch, 2*inch, 2*inch])
    metrics_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#10b981')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 11),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.lightgrey),
        ('GRID', (0, 0), (-1, -1), 1, colors.black)
    ]))
    story.append(metrics_table)
    story.append(Spacer(1, 0.3*inch))
    
    # Evaluation Details
    eval_details = session_data.get('evaluation_details', {})
    
    if eval_details:
        # Strengths
        story.append(Paragraph("💪 Strengths", heading_style))
        strengths = eval_details.get('strengths', [])
        for strength in strengths:
            bullet = Paragraph(f"• {strength}", styles['Normal'])
            story.append(bullet)
        story.append(Spacer(1, 0.2*inch))
        
        # Areas for Improvement
        story.append(Paragraph("🎯 Areas for Improvement", heading_style))
        improvements = eval_details.get('improvements', [])
        for improvement in improvements:
            bullet = Paragraph(f"• {improvement}", styles['Normal'])
            story.append(bullet)
        story.append(Spacer(1, 0.2*inch))
        
        # Detailed Feedback
        if eval_details.get('detailed_feedback'):
            story.append(Paragraph("Overall Feedback", heading_style))
            feedback_para = Paragraph(eval_details['detailed_feedback'], styles['Normal'])
            story.append(feedback_para)
            story.append(Spacer(1, 0.2*inch))
        
        # Priority Improvement
        if session_data.get('priority_improvement'):
            story.append(Paragraph("🎯 Your #1 Priority", heading_style))
            priority_para = Paragraph(
                f"<para backColor='#fef3c7' leftIndent=12 rightIndent=12 spaceBefore=12 spaceAfter=12>{session_data['priority_improvement']}</para>",
                styles['Normal']
            )
            story.append(priority_para)
    
    # Footer
    story.append(Spacer(1, 0.5*inch))
    footer = Paragraph(
        "<para align=center><i>Generated by AI Interview Coach | Keep practicing to improve!</i></para>",
        styles['Normal']
    )
    story.append(footer)
    
    # Build PDF
    doc.build(story)
    
    print(f"✅ PDF report generated: {pdf_path}")
    return pdf_path