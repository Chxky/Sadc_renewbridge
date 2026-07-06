import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card, Input, Button, Typography, Space, Divider, App, Tag,
} from 'antd';
import {
  PhoneOutlined, SafetyCertificateOutlined, BankOutlined, GlobalOutlined,
} from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import logo from '/logo.svg';

const { Title, Text, Paragraph } = Typography;

export default function LoginPage() {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [loading, setLoading] = useState(false);
  const { user, setupRecaptcha, sendOtp, verifyOtp, devBypass } = useAuth();
  const navigate = useNavigate();
  const { message } = App.useApp();

  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true });
    setupRecaptcha('recaptcha-container');
  }, [user, navigate, setupRecaptcha]);

  const handleSendOtp = async () => {
    if (phone.length < 10) {
      message.error('Please enter a valid phone number with country code');
      return;
    }
    setLoading(true);
    try {
      await sendOtp(phone);
      setStep('otp');
      message.success('OTP sent!');
    } catch (err: any) {
      message.error(err.message || 'Failed to send OTP');
    }
    setLoading(false);
  };

  const handleVerifyOtp = async () => {
    if (otp.length < 4) {
      message.error('Please enter the OTP code');
      return;
    }
    setLoading(true);
    try {
      await verifyOtp('', otp);
      message.success('Access granted');
      navigate('/dashboard');
    } catch (err: any) {
      message.error(err.message || 'Invalid OTP');
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    }}>
      <Card className="glass-panel" bordered={false} style={{ maxWidth: 440, width: '100%', padding: '24px 8px' }}>
        <Space direction="vertical" size="large" style={{ width: '100%', textAlign: 'center' }}>
          <div>
            <img src={logo} alt="SADC RenewBridge" style={{ width: '100%', maxWidth: 240, height: 'auto', marginBottom: 8 }} />
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 8 }}>
              <Tag color="green" style={{ borderRadius: 12, fontSize: 10, letterSpacing: 1 }}>ZIMBABWE DIGITAL TRUST</Tag>
              <Tag color="gold" style={{ borderRadius: 12, fontSize: 10, letterSpacing: 1 }}>6TH PILLAR</Tag>
            </div>
          </div>

          <Divider style={{ borderColor: 'rgba(255,255,255,0.06)', margin: '4px 0' }} />

          <div>
            <Title level={4} style={{ margin: '0 0 4px', fontFamily: 'Outfit', color: '#F1F5F9' }}>
              Regional Administrative Portal
            </Title>
            <Text style={{ color: '#94A3B8', fontSize: 13 }}>
              Ministry of Energy & Power Development — Authorized Access Only
            </Text>
          </div>

          {step === 'phone' ? (
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              <Paragraph style={{ color: '#94A3B8', fontSize: 14 }}>
                Enter your registered phone number to receive a secure verification code.
              </Paragraph>
              <Input
                size="large"
                prefix={<PhoneOutlined style={{ color: '#00FF88' }} />}
                placeholder="+27 82 123 4567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={{ backgroundColor: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, color: '#FFF', height: 50 }}
              />
              <Button
                type="primary"
                size="large"
                block
                loading={loading}
                onClick={handleSendOtp}
                style={{ height: 50, fontSize: 16, fontWeight: 600, borderRadius: 14 }}
              >
                Send Secure OTP
              </Button>
            </Space>
          ) : (
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              <Paragraph style={{ color: '#94A3B8' }}>
                Enter the code sent to <strong style={{ color: '#00FF88' }}>{phone}</strong>
              </Paragraph>
              <Input.OTP length={6} value={otp} onChange={setOtp} size="large" style={{ gap: 8 }} />
              <Button
                type="primary" size="large" block loading={loading}
                onClick={handleVerifyOtp}
                style={{ height: 50, fontSize: 16, fontWeight: 600, borderRadius: 14 }}
              >
                Verify & Access Portal
              </Button>
              <Button type="link" onClick={() => { setStep('phone'); setOtp(''); }} style={{ color: '#00E5FF' }}>
                Change phone number
              </Button>
            </Space>
          )}

          <Button
            onClick={devBypass}
            type="dashed"
            style={{ borderColor: '#00E5FF', color: '#00E5FF', borderRadius: 12, width: '100%' }}
          >
            Developer Bypass
          </Button>

          <Divider style={{ borderColor: 'rgba(255,255,255,0.06)', margin: '4px 0' }} />
          <Space>
            <SafetyCertificateOutlined style={{ color: '#00FF88', fontSize: 16 }} />
            <GlobalOutlined style={{ color: '#00E5FF', fontSize: 16 }} />
            <Text style={{ fontSize: 11, color: '#62748C' }}>
              Secured by Firebase Auth • AES-256 • TLS 1.3
            </Text>
          </Space>
        </Space>
      </Card>
      <div id="recaptcha-container" />
    </div>
  );
}
