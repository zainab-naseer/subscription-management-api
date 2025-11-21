import { AuthService } from '../src/auth/auth.service';
import { UsersService } from '../src/users/users.service';
import { JwtService } from '@nestjs/jwt';
import { SignupDto } from '../src/auth/dto/signup.dto';
import { LoginDto } from '../src/auth/dto/login.dto';

jest.mock('bcrypt', () => ({
  hash: jest.fn().mockResolvedValue('hashed'),
  compare: jest.fn().mockImplementation(async (provided: string, stored: string) => provided === stored)
}));

const mockUsersService = () => ({
  findByEmail: jest.fn(),
  create: jest.fn()
});

const mockJwtService = () => ({
  sign: jest.fn().mockReturnValue('signed-jwt')
});

describe('AuthService', () => {
  let service: AuthService;
  let usersService: ReturnType<typeof mockUsersService>;
  let jwtService: ReturnType<typeof mockJwtService>;

  beforeEach(() => {
    usersService = mockUsersService();
    jwtService = mockJwtService();
    service = new AuthService(usersService as unknown as UsersService, jwtService as unknown as JwtService);
  });

  it('signs up a new user', async () => {
    usersService.findByEmail.mockResolvedValue(null);
    usersService.create.mockResolvedValue({ _id: '123', email: 'test@test.com', role: 'user', password: 'hashed' });

    const dto = { email: 'test@test.com', password: 'password123' } as SignupDto;
    const response = await service.signup(dto);

    expect(usersService.create).toHaveBeenCalledWith({ email: 'test@test.com', password: 'hashed', role: undefined });
    expect(response.accessToken).toEqual('signed-jwt');
  });

  it('rejects duplicate signups', async () => {
    usersService.findByEmail.mockResolvedValue({ _id: '1' });

    await expect(service.signup({ email: 'test@test.com', password: 'pass12345' } as SignupDto)).rejects.toThrow(
      'Email already registered'
    );
  });

  it('throws on invalid login', async () => {
    usersService.findByEmail.mockResolvedValue(null);
    const dto = { email: 'test@test.com', password: 'password123' } as LoginDto;

    await expect(service.login(dto)).rejects.toThrow('Invalid credentials');
  });

  it('logs in with correct credentials', async () => {
    usersService.findByEmail.mockResolvedValue({
      _id: '123',
      email: 'user@test.com',
      role: 'user',
      password: 'password123'
    });

    const response = await service.login({ email: 'user@test.com', password: 'password123' } as LoginDto);
    expect(response.accessToken).toEqual('signed-jwt');
  });

  it('rejects login with wrong password', async () => {
    usersService.findByEmail.mockResolvedValue({
      _id: '123',
      email: 'user@test.com',
      role: 'user',
      password: 'password123'
    });

    await expect(service.login({ email: 'user@test.com', password: 'wrong' } as LoginDto)).rejects.toThrow(
      'Invalid credentials'
    );
  });
});
