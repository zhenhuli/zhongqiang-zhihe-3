'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth';

export default function LoginForm() {
  const { login } = useAuth();
  const [idCard, setIdCard] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [needRegister, setNeedRegister] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await login(
        idCard,
        needRegister ? name : undefined,
        needRegister ? phone : undefined
      );

      if (!result.success) {
        if (result.needRegister) {
          setNeedRegister(true);
          setError('该身份证号未注册，请填写姓名和手机号完成注册');
        } else {
          setError(result.message);
        }
      }
    } catch (err) {
      setError('登录失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: '500px', margin: '50px auto' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '30px' }}>🔐 用户登录</h2>
      
      {error && <div className="error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>身份证号 *</label>
          <input
            type="text"
            value={idCard}
            onChange={(e) => setIdCard(e.target.value)}
            placeholder="请输入身份证号"
            disabled={loading}
            required
          />
        </div>

        {needRegister && (
          <>
            <div className="form-group">
              <label>姓名 *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="请输入姓名"
                disabled={loading}
                required
              />
            </div>

            <div className="form-group">
              <label>手机号 *</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="请输入手机号"
                disabled={loading}
                required
              />
            </div>
          </>
        )}

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%', marginTop: '10px' }}
          disabled={loading}
        >
          {loading ? '登录中...' : needRegister ? '注册并登录' : '登录'}
        </button>
      </form>

      <p style={{ marginTop: '20px', fontSize: '14px', color: '#666', textAlign: 'center' }}>
        提示：输入任意身份证号即可登录，新用户需要填写姓名和手机号完成注册
      </p>
    </div>
  );
}
