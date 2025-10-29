import React, { useState } from 'react';

/**
 * Content Ideas Generator Component
 * React component for generating content ideas with AI
 */

interface GeneratedIdea {
  title: string;
  description: string;
  rationale: string;
  contentType: string;
  targetPlatform: string;
  hashtags: string[];
  keyPoints: string[];
}

interface GenerateResponse {
  success: boolean;
  data?: {
    id: number;
    ideas: GeneratedIdea[];
    metadata: {
      provider: string;
      model: string;
      latencyMs: number;
      tokensUsed?: number;
    };
  };
  error?: string;
}

export default function ContentIdeasGenerator() {
  const [persona, setPersona] = useState('');
  const [industry, setIndustry] = useState('');
  const [numberOfIdeas, setNumberOfIdeas] = useState(10);
  const [provider, setProvider] = useState<'openai' | 'gemini' | 'anthropic' | 'deepseek'>('gemini');
  const [temperature, setTemperature] = useState(0.8);

  const [loading, setLoading] = useState(false);
  const [ideas, setIdeas] = useState<GeneratedIdea[]>([]);
  const [metadata, setMetadata] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate
    if (!persona.trim() || !industry.trim()) {
      setError('Vui lòng nhập đầy đủ thông tin persona và industry');
      return;
    }

    setLoading(true);
    setError(null);
    setIdeas([]);
    setMetadata(null);

    try {
      const response = await fetch('/api/content-ideas/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          persona,
          industry,
          numberOfIdeas,
          provider,
          temperature,
        }),
      });

      const result: GenerateResponse = await response.json();

      if (result.success && result.data) {
        setIdeas(result.data.ideas);
        setMetadata(result.data.metadata);
      } else {
        setError(result.error || 'Có lỗi xảy ra khi tạo ý tưởng');
      }
    } catch (err) {
      setError('Không thể kết nối đến server');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setPersona('');
    setIndustry('');
    setNumberOfIdeas(10);
    setProvider('gemini');
    setTemperature(0.8);
    setIdeas([]);
    setMetadata(null);
    setError(null);
  };

  return (
    <div className="content-ideas-generator">
      <div className="container">
        <h1>AI Content Ideas Generator</h1>
        <p className="subtitle">Tạo ý tưởng nội dung tự động bằng AI</p>

        <div className="main-grid">
          {/* Form Section */}
          <div className="form-section">
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="persona">
                  Đối tượng khách hàng (Persona) *
                </label>
                <input
                  id="persona"
                  type="text"
                  value={persona}
                  onChange={(e) => setPersona(e.target.value)}
                  placeholder="VD: Nam giới 25-35 tuổi, yêu thích công nghệ, thu nhập trung bình khá"
                  disabled={loading}
                  required
                />
                <small>Mô tả chi tiết về đối tượng khách hàng mục tiêu</small>
              </div>

              <div className="form-group">
                <label htmlFor="industry">
                  Ngành nghề (Industry) *
                </label>
                <input
                  id="industry"
                  type="text"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  placeholder="VD: Công nghệ, Giáo dục, Bất động sản, Thời trang"
                  disabled={loading}
                  required
                />
                <small>Lĩnh vực kinh doanh hoặc ngành nghề</small>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="numberOfIdeas">
                    Số lượng ý tưởng
                  </label>
                  <input
                    id="numberOfIdeas"
                    type="number"
                    min="5"
                    max="20"
                    value={numberOfIdeas}
                    onChange={(e) => setNumberOfIdeas(parseInt(e.target.value))}
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="provider">
                    AI Provider
                  </label>
                  <select
                    id="provider"
                    value={provider}
                    onChange={(e) => setProvider(e.target.value as any)}
                    disabled={loading}
                  >
                    <option value="gemini">Gemini (Nhanh & Miễn phí)</option>
                    <option value="openai">OpenAI (GPT-4o Mini)</option>
                    <option value="anthropic">Claude (Chất lượng cao)</option>
                    <option value="deepseek">Deepseek</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="temperature">
                  Độ sáng tạo: {temperature}
                </label>
                <input
                  id="temperature"
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value))}
                  disabled={loading}
                />
                <div className="temperature-labels">
                  <span>Chính xác (0.0)</span>
                  <span>Cân bằng (0.5)</span>
                  <span>Sáng tạo (1.0)</span>
                </div>
              </div>

              {error && (
                <div className="error-message">
                  {error}
                </div>
              )}

              <div className="button-group">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? 'Đang tạo ý tưởng...' : 'Tạo ý tưởng'}
                </button>

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleReset}
                  disabled={loading}
                >
                  Reset
                </button>
              </div>
            </form>
          </div>

          {/* Results Section */}
          <div className="results-section">
            {loading && (
              <div className="loading">
                <div className="spinner"></div>
                <p>AI đang suy nghĩ và tạo ý tưởng cho bạn...</p>
              </div>
            )}

            {metadata && (
              <div className="metadata">
                <h3>Thông tin</h3>
                <div className="metadata-grid">
                  <div className="metadata-item">
                    <span className="label">Provider:</span>
                    <span className="value">{metadata.provider}</span>
                  </div>
                  <div className="metadata-item">
                    <span className="label">Model:</span>
                    <span className="value">{metadata.model}</span>
                  </div>
                  <div className="metadata-item">
                    <span className="label">Thời gian:</span>
                    <span className="value">{metadata.latencyMs}ms</span>
                  </div>
                  {metadata.tokensUsed && (
                    <div className="metadata-item">
                      <span className="label">Tokens:</span>
                      <span className="value">{metadata.tokensUsed}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {ideas.length > 0 && (
              <div className="ideas-list">
                <h2>
                  {ideas.length} Ý tưởng nội dung
                </h2>

                {ideas.map((idea, index) => (
                  <div key={index} className="idea-card">
                    <div className="idea-header">
                      <h3>
                        <span className="idea-number">{index + 1}</span>
                        {idea.title}
                      </h3>
                      <div className="idea-badges">
                        <span className="badge badge-type">{idea.contentType}</span>
                        <span className="badge badge-platform">{idea.targetPlatform}</span>
                      </div>
                    </div>

                    <p className="idea-description">{idea.description}</p>

                    <div className="idea-rationale">
                      <strong>Lý do (Rationale):</strong>
                      <p>{idea.rationale}</p>
                    </div>

                    <div className="idea-key-points">
                      <strong>Key Points:</strong>
                      <ul>
                        {idea.keyPoints.map((point, i) => (
                          <li key={i}>{point}</li>
                        ))}
                      </ul>
                    </div>

                    {idea.hashtags.length > 0 && (
                      <div className="idea-hashtags">
                        {idea.hashtags.map((tag, i) => (
                          <span key={i} className="hashtag">{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {!loading && ideas.length === 0 && !error && (
              <div className="empty-state">
                <p>Nhập thông tin và bấm "Tạo ý tưởng" để bắt đầu</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .content-ideas-generator {
          padding: 2rem;
          max-width: 1400px;
          margin: 0 auto;
        }

        h1 {
          font-size: 2.5rem;
          margin-bottom: 0.5rem;
          color: #1a1a1a;
        }

        .subtitle {
          color: #666;
          margin-bottom: 2rem;
        }

        .main-grid {
          display: grid;
          grid-template-columns: 400px 1fr;
          gap: 2rem;
        }

        @media (max-width: 1024px) {
          .main-grid {
            grid-template-columns: 1fr;
          }
        }

        .form-section {
          background: white;
          padding: 2rem;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          height: fit-content;
          position: sticky;
          top: 2rem;
        }

        .form-group {
          margin-bottom: 1.5rem;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        label {
          display: block;
          font-weight: 600;
          margin-bottom: 0.5rem;
          color: #333;
        }

        input[type="text"],
        input[type="number"],
        select {
          width: 100%;
          padding: 0.75rem;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 1rem;
        }

        input[type="text"]:focus,
        input[type="number"]:focus,
        select:focus {
          outline: none;
          border-color: #4CAF50;
        }

        input[type="range"] {
          width: 100%;
        }

        small {
          display: block;
          margin-top: 0.25rem;
          color: #666;
          font-size: 0.875rem;
        }

        .temperature-labels {
          display: flex;
          justify-content: space-between;
          font-size: 0.75rem;
          color: #666;
          margin-top: 0.25rem;
        }

        .button-group {
          display: flex;
          gap: 1rem;
        }

        .btn {
          flex: 1;
          padding: 0.875rem 1.5rem;
          border: none;
          border-radius: 4px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .btn-primary {
          background: #4CAF50;
          color: white;
        }

        .btn-primary:hover:not(:disabled) {
          background: #45a049;
        }

        .btn-secondary {
          background: #f5f5f5;
          color: #333;
        }

        .btn-secondary:hover:not(:disabled) {
          background: #e0e0e0;
        }

        .results-section {
          min-height: 400px;
        }

        .loading {
          text-align: center;
          padding: 3rem;
          background: white;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }

        .spinner {
          border: 4px solid #f3f3f3;
          border-top: 4px solid #4CAF50;
          border-radius: 50%;
          width: 50px;
          height: 50px;
          animation: spin 1s linear infinite;
          margin: 0 auto 1rem;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .error-message {
          background: #ffebee;
          color: #c62828;
          padding: 0.875rem;
          border-radius: 4px;
          margin-bottom: 1rem;
        }

        .metadata {
          background: white;
          padding: 1.5rem;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          margin-bottom: 1rem;
        }

        .metadata h3 {
          margin-top: 0;
          margin-bottom: 1rem;
        }

        .metadata-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1rem;
        }

        .metadata-item {
          display: flex;
          flex-direction: column;
        }

        .metadata-item .label {
          font-size: 0.875rem;
          color: #666;
        }

        .metadata-item .value {
          font-weight: 600;
          color: #333;
        }

        .ideas-list {
          background: white;
          padding: 2rem;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }

        .ideas-list h2 {
          margin-top: 0;
          margin-bottom: 1.5rem;
          color: #1a1a1a;
        }

        .idea-card {
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 1.5rem;
          margin-bottom: 1.5rem;
          transition: box-shadow 0.2s;
        }

        .idea-card:hover {
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }

        .idea-header {
          display: flex;
          justify-content: space-between;
          align-items: start;
          margin-bottom: 1rem;
        }

        .idea-header h3 {
          margin: 0;
          font-size: 1.25rem;
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .idea-number {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          background: #4CAF50;
          color: white;
          border-radius: 50%;
          font-size: 0.875rem;
          font-weight: 600;
        }

        .idea-badges {
          display: flex;
          gap: 0.5rem;
          flex-shrink: 0;
        }

        .badge {
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .badge-type {
          background: #e3f2fd;
          color: #1976d2;
        }

        .badge-platform {
          background: #f3e5f5;
          color: #7b1fa2;
        }

        .idea-description {
          color: #555;
          line-height: 1.6;
          margin-bottom: 1rem;
        }

        .idea-rationale {
          background: #f8f9fa;
          border-left: 3px solid #4CAF50;
          padding: 1rem;
          margin-bottom: 1rem;
          border-radius: 4px;
        }

        .idea-rationale strong {
          display: block;
          margin-bottom: 0.5rem;
          color: #4CAF50;
        }

        .idea-rationale p {
          margin: 0;
          color: #555;
          line-height: 1.6;
          font-style: italic;
        }

        .idea-key-points {
          margin-bottom: 1rem;
        }

        .idea-key-points strong {
          display: block;
          margin-bottom: 0.5rem;
          color: #333;
        }

        .idea-key-points ul {
          margin: 0;
          padding-left: 1.5rem;
        }

        .idea-key-points li {
          margin-bottom: 0.25rem;
          color: #555;
        }

        .idea-hashtags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .hashtag {
          background: #f5f5f5;
          color: #1976d2;
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
          font-size: 0.875rem;
        }

        .empty-state {
          text-align: center;
          padding: 3rem;
          background: white;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          color: #999;
        }
      `}</style>
    </div>
  );
}
