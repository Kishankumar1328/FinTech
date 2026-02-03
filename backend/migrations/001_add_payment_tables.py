"""
Database Migration: Add Payment and Webhook Tables
Revision ID: 001_add_payment_tables
"""

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers
revision = '001_add_payment_tables'
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    """Create payments and webhook_logs tables"""
    
    # Create payments table
    op.create_table(
        'payments',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('order_id', sa.String(length=255), nullable=False),
        sa.Column('payment_id', sa.String(length=255), nullable=True),
        sa.Column('user_id', sa.Integer(), nullable=True),
        sa.Column('amount', sa.Integer(), nullable=False),
        sa.Column('currency', sa.String(length=3), nullable=False, server_default='INR'),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='created'),
        sa.Column('provider', sa.String(length=50), nullable=False, server_default='razorpay'),
        sa.Column('receipt', sa.String(length=255), nullable=True),
        sa.Column('notes', sa.JSON(), nullable=True),
        sa.Column('signature', sa.String(length=512), nullable=True),
        sa.Column('verified_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('gateway_response', sa.JSON(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.PrimaryKeyConstraint('id'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ),
    )
    
    # Create indexes for payments table
    op.create_index('idx_order_id', 'payments', ['order_id'], unique=True)
    op.create_index('idx_payment_id', 'payments', ['payment_id'], unique=True)
    op.create_index('idx_user_id', 'payments', ['user_id'])
    op.create_index('idx_status', 'payments', ['status'])
    op.create_index('idx_user_status', 'payments', ['user_id', 'status'])
    op.create_index('idx_created_at', 'payments', ['created_at'])
    
    # Create webhook_logs table
    op.create_table(
        'webhook_logs',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('event_id', sa.String(length=255), nullable=False),
        sa.Column('event_type', sa.String(length=100), nullable=False),
        sa.Column('payment_id', sa.String(length=255), nullable=True),
        sa.Column('payload', sa.JSON(), nullable=False),
        sa.Column('signature', sa.String(length=512), nullable=False),
        sa.Column('signature_verified', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('processed', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('processed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('error_message', sa.String(length=1000), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
    )
    
    # Create indexes for webhook_logs table
    op.create_index('idx_event_id', 'webhook_logs', ['event_id'], unique=True)
    op.create_index('idx_webhook_payment_id', 'webhook_logs', ['payment_id'])
    op.create_index('idx_processed', 'webhook_logs', ['processed'])
    op.create_index('idx_payment_processed', 'webhook_logs', ['payment_id', 'processed'])
    op.create_index('idx_event_type', 'webhook_logs', ['event_type'])


def downgrade():
    """Drop payments and webhook_logs tables"""
    
    # Drop webhook_logs table indexes
    op.drop_index('idx_event_type', table_name='webhook_logs')
    op.drop_index('idx_payment_processed', table_name='webhook_logs')
    op.drop_index('idx_processed', table_name='webhook_logs')
    op.drop_index('idx_webhook_payment_id', table_name='webhook_logs')
    op.drop_index('idx_event_id', table_name='webhook_logs')
    
    # Drop webhook_logs table
    op.drop_table('webhook_logs')
    
    # Drop payments table indexes
    op.drop_index('idx_created_at', table_name='payments')
    op.drop_index('idx_user_status', table_name='payments')
    op.drop_index('idx_status', table_name='payments')
    op.drop_index('idx_user_id', table_name='payments')
    op.drop_index('idx_payment_id', table_name='payments')
    op.drop_index('idx_order_id', table_name='payments')
    
    # Drop payments table
    op.drop_table('payments')
