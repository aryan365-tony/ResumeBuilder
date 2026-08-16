import os
import glob
import re

sections_dir = "src/app/builder/[resumeId]/-sidebar/left/sections"
files = glob.glob(os.path.join(sections_dir, "*.tsx"))

for file in files:
    with open(file, "r") as f:
        content = f.read()
    
    if "SectionItem" not in content or "Reorder.Group" not in content:
        continue
        
    if "MasterCVAvailableItems" in content:
        continue
        
    print(f"Processing {file}...")
    
    # Update import
    content = re.sub(r'import \{([^}]+SectionItem[^}]+)\} from "\.\./shared/section-item";', 
                     lambda m: f'import {{{m.group(1)}, MasterCVAvailableItems}} from "../shared/section-item";', 
                     content)
                     
    # Extract title and subtitle
    match = re.search(r'title=\{([^}]+)\}(?:\s+subtitle=\{([^}]+)\})?', content)
    if not match:
        print(f"Skipping {file}, no title found")
        continue
    
    title_expr = match.group(1)
    subtitle_expr = match.group(2)
    
    subtitle_prop = ' subtitle={(item) => ' + subtitle_expr + '}' if subtitle_expr else ''
    
    type_match = re.search(r'<SectionBase[^>]+type="([^"]+)"', content)
    if not type_match:
        type_match = re.search(r'<SectionItem[^>]+type="([^"]+)"', content)
    
    section_type = type_match.group(1) if type_match else "custom"
    
    custom_section_id_prop = ""
    if "customSectionId={section.id}" in content:
        custom_section_id_prop = "\n\t\t\t\tcustomSectionId={section.id}"
        
    injection = (
        '\n\t\t\t<MasterCVAvailableItems\n'
        '\t\t\t\ttype="' + section_type + '"' + custom_section_id_prop + '\n'
        '\t\t\t\tcurrentItems={section.items}\n'
        '\t\t\t\ttitle={(item) => ' + title_expr + '}' + subtitle_prop + '\n'
        '\t\t\t/>'
    )
            
    content = content.replace("</Reorder.Group>", "</Reorder.Group>" + injection)
    
    with open(file, "w") as f:
        f.write(content)

