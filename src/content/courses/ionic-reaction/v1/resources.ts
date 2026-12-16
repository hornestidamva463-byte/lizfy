import type { Resource } from '../../../../domain/content/types';

// 本阶段不登记具体资源，避免编造来源、许可或审核状态；门控由 Schema、校验函数与测试覆盖。
export const resources: Resource[] = [];
