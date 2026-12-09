import { gatewayService } from '../services/gatewayService.js';
import { validateChatCompletionRequest } from '../utils/gatewayValidator.js';
import { normalizeProviderError } from '../utils/errorNormalizer.js';
import { MODEL_CATALOG } from '../config/models.js';

export const gatewayController = {
  listModels: async (req, res) => {
    const models = Object.entries(MODEL_CATALOG).map(([id, cfg]) => ({
      id,
      object: 'model',
      owned_by: cfg.provider,
      name: cfg.name,
      provider: cfg.provider,
      inputCostPer1M: cfg.inputCostPer1M,
      outputCostPer1M: cfg.outputCostPer1M,
      contextWindow: cfg.contextWindow,
      default: Boolean(cfg.default)
    }));

    return res.json({
      success: true,
      object: 'list',
      data: models,
      models
    });
  },

  createChatCompletion: async (req, res) => {
    try {
      // 1. Strict Schema Validation
      const validatedPayload = validateChatCompletionRequest(req.body);

      // 2. Gateway Execution
      const completion = await gatewayService.processChatCompletion({
        gatewayContext: req.gatewayContext,
        messages: validatedPayload.messages,
        model: validatedPayload.model,
        temperature: validatedPayload.temperature,
        maxTokens: validatedPayload.maxTokens,
        bypassCache: req.body.bypass_cache || req.body.bypassCache || false
      });

      return res.json(completion);
    } catch (err) {
      const { statusCode, error } = normalizeProviderError(err);
      return res.status(statusCode).json({ error });
    }
  }
};
