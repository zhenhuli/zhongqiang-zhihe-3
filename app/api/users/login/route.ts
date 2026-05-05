import { NextResponse } from 'next/server';
import { findUser, createUser, getUserById } from '@/lib/store';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, idCard, phone } = body;

    if (!idCard) {
      return NextResponse.json(
        { success: false, message: '请输入身份证号' },
        { status: 400 }
      );
    }

    // 查找现有用户
    let user = findUser(idCard);

    if (user) {
      // 用户已存在，登录成功
      return NextResponse.json({
        success: true,
        message: '登录成功',
        data: user,
      });
    } else {
      // 用户不存在，需要注册
      if (!name || !phone) {
        return NextResponse.json(
          { success: false, message: '新用户请填写姓名和手机号', needRegister: true },
          { status: 400 }
        );
      }

      // 创建新用户
      user = createUser(name, idCard, phone);
      return NextResponse.json({
        success: true,
        message: '注册并登录成功',
        data: user,
      });
    }
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, message: '服务器错误' },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');

  if (!userId) {
    return NextResponse.json(
      { success: false, message: '缺少用户ID' },
      { status: 400 }
    );
  }

  const user = getUserById(userId);
  if (!user) {
    return NextResponse.json(
      { success: false, message: '用户不存在' },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, data: user });
}
