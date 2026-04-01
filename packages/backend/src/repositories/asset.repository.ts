import { DatabaseConfig } from '@/configs'
import { Asset } from '@/entities'
import type { ASSET_CLASS } from '@aurum/shared'

export class AssetRepository {
  private repository = DatabaseConfig.getRepository(Asset)

  async findByUserId(userId: string): Promise<Asset[]> {
    return this.repository.find({
      where: { user: { id: userId } },
      order: { value: 'DESC' },
    })
  }

  async findById(id: string): Promise<Asset | null> {
    return this.repository.findOne({ where: { id }, relations: ['user'] })
  }

  async findByIdAndUserId(id: string, userId: string): Promise<Asset | null> {
    return this.repository.findOne({ where: { id, user: { id: userId } } })
  }

  async create(data: Partial<Asset>): Promise<Asset> {
    const asset = this.repository.create(data)
    return this.repository.save(asset)
  }

  async update(id: string, data: Partial<Asset>): Promise<Asset | null> {
    await this.repository.update(id, data)
    return this.findById(id)
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id)
    return (result.affected ?? 0) > 0
  }

  async getTotalValueByUserId(userId: string): Promise<number> {
    const result = await this.repository
      .createQueryBuilder('asset')
      .select('SUM(asset.value)', 'total')
      .where('asset.user.id = :userId', { userId })
      .getRawOne<{ total: string }>()
    return parseFloat(result?.total ?? '0')
  }

  async getValueByClass(userId: string): Promise<{ class: ASSET_CLASS; total: number }[]> {
    const rows = await this.repository
      .createQueryBuilder('asset')
      .select('asset.class', 'class')
      .addSelect('SUM(asset.value)', 'total')
      .where('asset.user.id = :userId', { userId })
      .groupBy('asset.class')
      .getRawMany<{ class: ASSET_CLASS; total: string }>()
    return rows.map((r) => ({ class: r.class, total: parseFloat(r.total) }))
  }
}
