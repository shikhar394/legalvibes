"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

import { 
  Plus,
  Trash2,
  Edit3,
  Save,
  X,
  Scale,

  Download,
  AlertCircle
} from "lucide-react";

interface JuryInstruction {
  id: string;
  instruction: string;
  dateCreated: string;
  order: number;
  related_messages: string[];
  related_texts: string[];
}

interface JuryInstructionsProps {
  caseId?: string;
}

export function JuryInstructions({ caseId = "default" }: JuryInstructionsProps) {
  const [instructions, setInstructions] = useState<JuryInstruction[]>([]);
  const [newInstruction, setNewInstruction] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load existing instructions on component mount
  useEffect(() => {
    loadInstructions();
  }, [caseId]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadInstructions = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/jury_instruction/${caseId}_instructions.json`);
      if (response.ok) {
        const jsonData = await response.json();
        setInstructions(jsonData);
      } else {
        // File doesn't exist yet, start with empty array
        setInstructions([]);
      }
    } catch (error) {
      console.error('Error loading instructions:', error);
      setInstructions([]);
    } finally {
      setLoading(false);
    }
  };



  const saveInstructionsToFile = async (instructionsToSave: JuryInstruction[]) => {
    try {
      setSaving(true);
      
      // Send to API endpoint to save the file as JSON
      const response = await fetch('/api/save-jury-instructions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ caseId, instructions: instructionsToSave })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save instructions');
      }
      
      const result = await response.json();
      console.log('Instructions saved successfully:', result);
      
    } catch (error) {
      console.error('Error saving instructions:', error);
      throw error;
    } finally {
      setSaving(false);
    }
  };

  const addInstruction = async () => {
    if (!newInstruction.trim()) return;
    
    const newInstructionObj: JuryInstruction = {
      id: `instruction_${Date.now()}`,
      instruction: newInstruction.trim(),
      dateCreated: new Date().toISOString().split('T')[0],
      order: instructions.length + 1,
      related_messages: [],
      related_texts: []
    };
    
    const updatedInstructions = [...instructions, newInstructionObj];
    setInstructions(updatedInstructions);
    setNewInstruction("");
    
    try {
      await saveInstructionsToFile(updatedInstructions);
    } catch {
      // Revert on error
      setInstructions(instructions);
      alert('Failed to save instruction. Please try again.');
    }
  };

  const startEditing = (instruction: JuryInstruction) => {
    setEditingId(instruction.id);
    setEditingText(instruction.instruction);
  };

  const saveEdit = async () => {
    if (!editingText.trim() || !editingId) return;
    
    const updatedInstructions = instructions.map(inst =>
      inst.id === editingId 
        ? { ...inst, instruction: editingText.trim() }
        : inst
    );
    
    const originalInstructions = instructions;
    setInstructions(updatedInstructions);
    setEditingId(null);
    setEditingText("");
    
    try {
      await saveInstructionsToFile(updatedInstructions);
    } catch {
      // Revert on error
      setInstructions(originalInstructions);
      alert('Failed to save changes. Please try again.');
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingText("");
  };

  const deleteInstruction = async (id: string) => {
    if (!confirm('Are you sure you want to delete this instruction?')) return;
    
    const updatedInstructions = instructions
      .filter(inst => inst.id !== id)
      .map((inst, index) => ({ ...inst, order: index + 1 })); // Reorder
    
    const originalInstructions = instructions;
    setInstructions(updatedInstructions);
    
    try {
      await saveInstructionsToFile(updatedInstructions);
    } catch {
      // Revert on error
      setInstructions(originalInstructions);
      alert('Failed to delete instruction. Please try again.');
    }
  };

  const exportInstructions = () => {
    const jsonContent = JSON.stringify(instructions, null, 2);
    
    const blob = new Blob([jsonContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jury_instructions_${caseId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="p-4">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Jury Instructions</h2>
            <p className="text-sm text-gray-600">
              {instructions.length} instruction{instructions.length !== 1 ? 's' : ''} created
            </p>
          </div>
          
          {instructions.length > 0 && (
            <Button variant="outline" size="sm" onClick={exportInstructions}>
              <Download className="w-4 h-4 mr-2" />
              Export Instructions
            </Button>
          )}
        </div>

        {/* Add New Instruction */}
        <Card className="p-4 mb-6">
          <div className="flex items-center gap-2 mb-2">
            <Scale className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-gray-700">Add New Jury Instruction</span>
          </div>
          <div className="flex gap-3">
            <Input
              value={newInstruction}
              onChange={(e) => setNewInstruction(e.target.value)}
              placeholder="Enter a single jury instruction (e.g., 'The plaintiff must prove damages by a preponderance of the evidence')"
              className="flex-1"
              onKeyPress={(e) => e.key === 'Enter' && addInstruction()}
            />
            <Button 
              onClick={addInstruction} 
              disabled={!newInstruction.trim() || saving}
              size="sm"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add
            </Button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            <AlertCircle className="w-3 h-3 inline mr-1" />
            Each input should contain one complete instruction that the jury will use to assess the case.
          </p>
        </Card>
      </div>

      {/* Instructions List */}
      <div className="space-y-3">
        {instructions.length === 0 ? (
          <Card className="p-8 text-center">
            <Scale className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No jury instructions yet
            </h3>
            <p className="text-gray-500">
              Add instructions above to guide the jury&apos;s assessment of this case.
            </p>
          </Card>
        ) : (
          instructions.map((instruction, index) => (
            <Card 
              key={instruction.id}
              className="p-4 hover:shadow-md transition-all"
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-1">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-blue-600">{index + 1}</span>
                  </div>
                </div>
                
                <div className="flex-1 min-w-0">
                  {editingId === instruction.id ? (
                    <div className="space-y-3">
                      <Input
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        className="w-full"
                        onKeyPress={(e) => e.key === 'Enter' && saveEdit()}
                      />
                      <div className="flex gap-2">
                        <Button size="sm" onClick={saveEdit} disabled={saving}>
                          <Save className="w-3 h-3 mr-1" />
                          Save
                        </Button>
                        <Button size="sm" variant="outline" onClick={cancelEdit}>
                          <X className="w-3 h-3 mr-1" />
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-gray-900 leading-relaxed mb-2">
                        {instruction.instruction}
                      </p>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span>Created: {new Date(instruction.dateCreated).toLocaleDateString()}</span>
                        <Badge variant="secondary" className="text-xs">
                          Instruction #{instruction.order}
                        </Badge>
                      </div>
                    </>
                  )}
                </div>
                
                {editingId !== instruction.id && (
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => startEditing(instruction)}
                      className="h-8 w-8 p-0"
                    >
                      <Edit3 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteInstruction(instruction.id)}
                      className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          ))
        )}
      </div>

      {saving && (
        <div className="fixed bottom-4 right-4 bg-blue-600 text-white px-4 py-2 rounded-md shadow-lg">
          <div className="flex items-center gap-2">
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
            <span>Saving instructions...</span>
          </div>
        </div>
      )}
    </div>
  );
}