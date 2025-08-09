import { NextRequest, NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const { caseId, instructions } = await request.json();
    
    if (!caseId || !instructions) {
      return NextResponse.json(
        { error: 'Missing caseId or instructions' },
        { status: 400 }
      );
    }
    
    // Sanitize the caseId to prevent directory traversal
    const sanitizedCaseId = caseId.replace(/[^a-zA-Z0-9-_]/g, '');
    
    // Define the file path
    const fileName = `${sanitizedCaseId}_instructions.json`;
    const filePath = path.join(process.cwd(), 'public', 'jury_instruction', fileName);
    
    // Convert instructions to JSON format
    const jsonContent = JSON.stringify(instructions, null, 2);
    
    // Write the file
    await writeFile(filePath, jsonContent, 'utf8');
    
    return NextResponse.json({ 
      success: true, 
      message: 'Instructions saved successfully',
      fileName,
      instructionsCount: instructions.length 
    });
    
  } catch (error) {
    console.error('Error saving jury instructions:', error);
    return NextResponse.json(
      { error: 'Failed to save instructions' },
      { status: 500 }
    );
  }
}