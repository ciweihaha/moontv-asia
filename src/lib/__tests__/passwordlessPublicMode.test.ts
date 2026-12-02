/**
 * 取消访问密码：单密码 localstorage 模式未配置 PASSWORD 时进入公开模式；
 * 已配置密码或数据库模式都不放行。
 */

describe('isPasswordlessPublicMode', () => {
  const originalStorageType = process.env.NEXT_PUBLIC_STORAGE_TYPE;
  const originalPassword = process.env.PASSWORD;

  beforeEach(() => {
    jest.resetModules();
    delete process.env.NEXT_PUBLIC_STORAGE_TYPE;
    delete process.env.PASSWORD;
  });

  afterAll(() => {
    if (originalStorageType === undefined) {
      delete process.env.NEXT_PUBLIC_STORAGE_TYPE;
    } else {
      process.env.NEXT_PUBLIC_STORAGE_TYPE = originalStorageType;
    }
    if (originalPassword === undefined) {
      delete process.env.PASSWORD;
    } else {
      process.env.PASSWORD = originalPassword;
    }
  });

  async function freshAuth() {
    return (await import('@/lib/auth')) as typeof import('@/lib/auth');
  }

  it('localstorage 未配置 PASSWORD → 公开模式', async () => {
    process.env.NEXT_PUBLIC_STORAGE_TYPE = 'localstorage';
    const auth = await freshAuth();
    expect(auth.isPasswordlessPublicMode()).toBe(true);
  });

  it('未设置存储类型且未配置 PASSWORD → 默认 localstorage 公开模式', async () => {
    const auth = await freshAuth();
    expect(auth.isPasswordlessPublicMode()).toBe(true);
  });

  it('localstorage 已配置 PASSWORD → 仍需登录', async () => {
    process.env.NEXT_PUBLIC_STORAGE_TYPE = 'localstorage';
    process.env.PASSWORD = 'configured';
    const auth = await freshAuth();
    expect(auth.isPasswordlessPublicMode()).toBe(false);
  });

  it('数据库模式未配置站长 PASSWORD → 不取消用户登录', async () => {
    process.env.NEXT_PUBLIC_STORAGE_TYPE = 'd1';
    const auth = await freshAuth();
    expect(auth.isPasswordlessPublicMode()).toBe(false);
  });
});
