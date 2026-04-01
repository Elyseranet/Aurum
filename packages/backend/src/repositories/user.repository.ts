import { DatabaseConfig } from '@/configs'
import { User } from '@/entities'

export class UserRepository {
  private repository = DatabaseConfig.getRepository(User)

  async findAll(): Promise<User[]> {
    return this.repository.find({ select: ['id', 'email', 'firstName', 'lastName', 'plan', 'createdAt', 'updatedAt'] })
  }

  async findById(id: string): Promise<User | null> {
    return this.repository.findOne({ where: { id }, relations: ['accounts'] })
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.repository.findOne({ where: { email } })
  }

  async create(userData: Partial<User>): Promise<User> {
    const user = this.repository.create(userData)
    return this.repository.save(user)
  }

  async update(id: string, userData: Partial<User>): Promise<User | null> {
    await this.repository.update(id, userData)
    return this.findById(id)
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id)
    return (result.affected ?? 0) > 0
  }
}
