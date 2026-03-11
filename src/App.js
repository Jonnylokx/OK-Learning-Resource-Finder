import React, { useState } from 'react';
import { Plus, Trash2, Search, BookOpen, Award, Volume2, Video, FileText, Podcast, ExternalLink, Edit2, X, Check, Sparkles, Lightbulb } from 'lucide-react';

export default function App() {
  const [competencies, setCompetencies] = useState('');
  const [roleLevels, setRoleLevels] = useState({
    individual: false,
    newManager: false,
    seasonedManager: false
  });
  const [language, setLanguage] = useState('English');
  const [trainingTypes, setTrainingTypes] = useState({
    courses: true,
    books: false,
    videos: false,
    youtube: false,
    podcasts: false,
    certifications: false
  });
  const [internalResources, setInternalResources] = useState([
    { id: 1, title: 'Leadership Framework Guide', type: 'internal', link: '' },
    { id: 2, title: 'Communication Skills Handbook', type: 'internal', link: '' }
  ]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingRecId, setEditingRecId] = useState(null);
  const [editingLink, setEditingLink] = useState('');

  const resourceIcons = {
    courses: <BookOpen className="w-5 h-5" />,
    books: <FileText className="w-5 h-5" />,
    videos: <Video className="w-5 h-5" />,
    youtube: <Video className="w-5 h-5" />,
    podcasts: <Podcast className="w-5 h-5" />,
    certifications: <Award className="w-5 h-5" />,
    internal: <FileText className="w-5 h-5" />
  };

  const resourceColors = {
    courses: 'bg-blue-100 border-blue-500 text-blue-700',
    books: 'bg-purple-100 border-purple-500 text-purple-700',
    videos: 'bg-red-100 border-red-500 text-red-700',
    youtube: 'bg-orange-100 border-orange-500 text-orange-700',
    podcasts: 'bg-green-100 border-green-500 text-green-700',
    certifications: 'bg-yellow-100 border-yellow-500 text-yellow-700',
    internal: 'bg-indigo-100 border-indigo-500 text-indigo-700'
  };

  const getRecommendations = async () => {
    if (!competencies.trim()) {
      alert('Please enter the competencies or training gaps');
      return;
    }

    setLoading(true);
    const selectedTypes = Object.keys(trainingTypes).filter(key => trainingTypes[key]);
    
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 2000,
          messages: [
            {
              role: "user",
              content: `You are an L&D expert. Based on the following training needs and resource types, recommend relevant learning resources WITH DIRECT LINKS.

TRAINING NEEDS/COMPETENCIES:
${competencies}

ROLE LEVEL(S): ${Object.keys(roleLevels).filter(key => roleLevels[key]).map(key => key === 'individual' ? 'Individual Contributor' : key === 'newManager' ? 'New Manager' : 'Seasoned Manager').join(', ') || 'Not specified'}

PREFERRED LANGUAGE: ${language}

REQUESTED RESOURCE TYPES: ${selectedTypes.join(', ')}

INTERNAL RESOURCES AVAILABLE:
${internalResources.map(r => `- ${r.title}${r.link ? ` (${r.link})` : ''}`).join('\n')}

Please provide 5-8 specific resource recommendations that address these competencies. For EACH recommendation, you MUST:
1. Resource title
2. Type (from the requested types)
3. Brief description of why it's relevant (2-3 sentences)
4. A REAL, DIRECT link to the actual resource (this is CRITICAL - provide actual URLs, not placeholder links)
5. If it matches internal resources, note that

For external resources, provide REAL working links:
- For online courses: Link directly to Coursera, LinkedIn Learning, Udemy, etc course pages
- For books: Amazon, publisher websites, or Goodreads links
- For videos/webinars: YouTube, Vimeo, or platform-specific links
- For certifications: Official certification body websites
- For podcasts: Spotify, Apple Podcasts, or podcast platform links
- For internal resources: Use the links provided in the list above

Format as a simple JSON array with objects containing: {title, type, description, source, relevance, link}
Return ONLY valid JSON, no other text.`
            }
          ]
        })
      });

      const data = await response.json();
      const responseText = data.content[0].text;
      const cleanedText = responseText.replace(/```json|```/g, '').trim();
      const recs = JSON.parse(cleanedText);
      const recsWithIds = recs.map((rec, idx) => ({ ...rec, id: idx, customLink: rec.link || '' }));
      setRecommendations(recsWithIds);
    } catch (error) {
      console.error('Error:', error);
      alert('Error generating recommendations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleRoleLevel = (level) => {
    setRoleLevels(prev => ({
      ...prev,
      [level]: !prev[level]
    }));
  };

  const toggleTrainingType = (type) => {
    setTrainingTypes(prev => ({
      ...prev,
      [type]: !prev[type]
    }));
  };

  const startEditingLink = (recId, currentLink) => {
    setEditingRecId(recId);
    setEditingLink(currentLink || '');
  };

  const saveLink = (recId) => {
    setRecommendations(recs => 
      recs.map(rec => 
        rec.id === recId ? { ...rec, customLink: editingLink } : rec
      )
    );
    setEditingRecId(null);
    setEditingLink('');
  };

  const deleteLink = (recId) => {
    setRecommendations(recs => 
      recs.map(rec => 
        rec.id === recId ? { ...rec, customLink: '' } : rec
      )
    );
  };

  const resetSearch = () => {
    setCompetencies('');
    setRoleLevels({
      individual: false,
      newManager: false,
      seasonedManager: false
    });
    setLanguage('English');
    setTrainingTypes({
      courses: true,
      books: false,
      videos: false,
      youtube: false,
      podcasts: false,
      certifications: false
    });
    setRecommendations([]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header with gradient */}
        <div className="mb-10 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <Sparkles className="w-8 h-8 text-yellow-400" />
            <h1 className="text-5xl font-bold bg-gradient-to-r from-yellow-300 via-pink-300 to-purple-300 bg-clip-text text-transparent">OK Learning Resource Finder</h1>
            <Sparkles className="w-8 h-8 text-yellow-400" />
          </div>
          <p className="text-purple-200 text-lg">Don't know where to start, or can't find the right learning resource? Use me to curate a list of learning resources!</p>
        </div>

        {/* Recommendation Section */}
        <div className="space-y-6">
          {/* Input Section */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl shadow-2xl p-8 border border-purple-500 border-opacity-30">
            {/* How to use me */}
            <div className="mb-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl p-6">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Lightbulb className="w-5 h-5" />
                How to use me
              </h2>
              <ol className="list-decimal list-inside space-y-2 text-blue-50 text-sm font-medium">
                <li>Under "Training Needs", input what you wish to learn.</li>
                <li>Select your "Role", and preferred "Language".</li>
                <li>Choose the types of resources (You can select multiple).</li>
              </ol>
            </div>

            <h2 className="text-2xl font-bold text-white mb-4">Training Needs</h2>
            
            <textarea
              value={competencies}
              onChange={(e) => setCompetencies(e.target.value)}
              placeholder="Enter the competencies, skills gaps, or training needs. Example: 'New managers need training in emotional intelligence, delegation, and performance management'"
              className="w-full h-24 p-4 border-2 border-purple-400 rounded-xl focus:ring-2 focus:ring-yellow-400 focus:border-transparent mb-6 resize-none bg-slate-900 text-white placeholder-slate-400 text-sm"
            />

            <h3 className="font-bold text-white mb-4 text-lg">Role Level</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
              {[
                { key: 'individual', label: 'Individual Contributor' },
                { key: 'newManager', label: 'New Manager' },
                { key: 'seasonedManager', label: 'Seasoned Manager' }
              ].map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setRoleLevels({
                    individual: key === 'individual',
                    newManager: key === 'newManager',
                    seasonedManager: key === 'seasonedManager'
                  })}
                  className={`p-4 rounded-xl border-2 transition duration-200 font-semibold text-sm ${
                    roleLevels[key]
                      ? 'border-yellow-400 bg-gradient-to-br from-yellow-400 to-orange-400 text-slate-900 shadow-lg'
                      : 'border-purple-400 border-opacity-50 bg-slate-900 text-purple-200 hover:border-purple-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mb-6">
              <h3 className="font-bold text-white mb-3 text-lg">Language</h3>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full p-4 border-2 border-purple-400 rounded-xl focus:ring-2 focus:ring-yellow-400 focus:border-transparent bg-slate-900 text-white font-medium"
              >
                <option value="English">English</option>
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
                <option value="German">German</option>
                <option value="Mandarin Chinese">Mandarin Chinese</option>
                <option value="Japanese">Japanese</option>
                <option value="Portuguese">Portuguese</option>
                <option value="Korean">Korean</option>
                <option value="Italian">Italian</option>
                <option value="Dutch">Dutch</option>
                <option value="Russian">Russian</option>
                <option value="Arabic">Arabic</option>
              </select>
            </div>

            <h3 className="font-bold text-white mb-4 text-lg">Resource Types to Include</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
              {[
                { key: 'courses', label: 'Online Courses', icon: BookOpen },
                { key: 'books', label: 'Books', icon: FileText },
                { key: 'videos', label: 'Videos/Webinars', icon: Video },
                { key: 'youtube', label: 'YouTube Videos', icon: Video },
                { key: 'podcasts', label: 'Podcasts', icon: Podcast },
                { key: 'certifications', label: 'Certifications', icon: Award }
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => toggleTrainingType(key)}
                  className={`p-4 rounded-xl border-2 transition duration-200 font-semibold text-sm flex items-center gap-2 justify-center ${
                    trainingTypes[key]
                      ? `${resourceColors[key]} border-2 shadow-lg`
                      : 'border-slate-600 bg-slate-900 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>

            <button
              onClick={getRecommendations}
              disabled={loading}
              className="w-full bg-gradient-to-r from-yellow-400 via-pink-400 to-purple-400 hover:from-yellow-300 hover:via-pink-300 hover:to-purple-300 disabled:opacity-50 disabled:cursor-not-allowed text-slate-900 font-bold py-4 rounded-xl transition duration-200 flex items-center justify-center gap-2 text-lg shadow-xl hover:shadow-2xl"
            >
              {loading ? (
                <>
                  <div className="animate-spin">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  Generating Recommendations...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  Get Recommendations
                </>
              )}
            </button>
          </div>

          {/* Results Section */}
          {recommendations.length > 0 && (
            <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl shadow-2xl p-8 border border-purple-500 border-opacity-30">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Recommended Resources ({recommendations.length})</h2>
                <button
                  onClick={resetSearch}
                  className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white px-4 py-2 rounded-lg text-sm font-bold transition duration-200 shadow-lg hover:shadow-xl"
                >
                  Start New Search
                </button>
              </div>
              <div className="space-y-4">
                {recommendations.map((rec, idx) => (
                  <div key={idx} className={`border-l-4 ${resourceColors[rec.type]} border-opacity-50 p-5 bg-slate-900 rounded-xl transition duration-200 hover:shadow-lg`}>
                    <div className="flex items-start gap-3 mb-2">
                      <div className={`p-3 rounded-lg ${resourceColors[rec.type]}`}>
                        {resourceIcons[rec.type] || <BookOpen className="w-5 h-5" />}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-white text-lg">{rec.title}</h3>
                        <p className={`text-sm font-bold ${resourceColors[rec.type]}`}>{rec.type.charAt(0).toUpperCase() + rec.type.slice(1)}</p>
                      </div>
                    </div>
                    
                    <p className="text-slate-300 text-sm mb-3 ml-0">{rec.description}</p>
                    
                    {rec.source && <p className="text-xs text-slate-400 mb-2">Source: {rec.source}</p>}
                    {rec.relevance && <p className="text-xs text-yellow-300 font-bold mb-3">Relevance: {rec.relevance}</p>}

                    {/* Link Section */}
                    <div className="bg-slate-800 rounded-lg p-3 mt-3">
                      {editingRecId === rec.id ? (
                        <div className="flex gap-2">
                          <input
                            type="url"
                            value={editingLink}
                            onChange={(e) => setEditingLink(e.target.value)}
                            placeholder="Paste the resource link here"
                            className="flex-1 p-2 border-2 border-purple-400 rounded text-sm focus:ring-2 focus:ring-yellow-400 bg-slate-900 text-white"
                          />
                          <button
                            onClick={() => saveLink(rec.id)}
                            className="bg-green-500 hover:bg-green-600 text-white px-3 py-2 rounded text-sm transition flex items-center gap-1 font-bold"
                          >
                            <Check className="w-4 h-4" />
                            Save
                          </button>
                          <button
                            onClick={() => setEditingRecId(null)}
                            className="bg-slate-600 hover:bg-slate-500 text-white px-3 py-2 rounded text-sm transition flex items-center gap-1 font-bold"
                          >
                            <X className="w-4 h-4" />
                            Cancel
                          </button>
                        </div>
                      ) : rec.customLink ? (
                        <div className="flex items-center gap-2">
                          <a
                            href={rec.customLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 text-yellow-400 hover:text-yellow-300 hover:underline text-sm break-all flex items-center gap-2 font-bold"
                          >
                            <ExternalLink className="w-4 h-4 flex-shrink-0" />
                            Visit Resource
                          </a>
                          <button
                            onClick={() => startEditingLink(rec.id, rec.customLink)}
                            className="text-slate-400 hover:text-purple-400 transition p-1"
                            title="Edit link"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => startEditingLink(rec.id, '')}
                          className="text-sm text-purple-300 hover:text-purple-200 flex items-center gap-1 font-bold"
                        >
                          <Plus className="w-3 h-3" />
                          Add Link (Optional)
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
