import os
import re

app_dirs = ['mobile/app', 'mobile/components']
files = []
for ad in app_dirs:
    if os.path.exists(ad):
        for root, dirs, fnames in os.walk(ad):
            for f in fnames:
                if f.endswith(('.tsx', '.jsx', '.ts', '.js')):
                    files.append(os.path.join(root, f))

print(f"Scanning {len(files)} files...")

for fpath in files:
    with open(fpath, 'r', encoding='utf-8') as f:
        lines = f.readlines()
    
    for idx, line in enumerate(lines):
        line_num = idx + 1
        trimmed = line.strip()

        # 1. Check for array.length && < (evaluates to 0 when empty, causing text node 0 inside View)
        if re.search(r'\{\s*[\w\.\?]+(?:\.length)\s*&&', line):
            print(f"[LENGTH_NUMBER] {fpath}:{line_num} -> {trimmed[:100]}")

        # 2. Check for string && < (e.g. {price &&, {commodity &&, {search &&, etc.)
        # If string is empty "", it evaluates to "" which is rendered as a text node inside <View>
        string_matches = re.findall(r'\{\s*([a-zA-Z_]\w*)\s*&&', line)
        for var_name in string_matches:
            if var_name in ['price', 'quantity', 'commodity', 'error', 'search', 'query', 'filter', 'text', 'name', 'phone']:
                print(f"[STRING_TRUTHY] {fpath}:{line_num} (var: {var_name}) -> {trimmed[:100]}")

        # 3. Check for stray dots, commas, characters between JSX tags
        # e.g. </Text> . <View> or </View> , <View> or > . <
        stray_chars = re.findall(r'>\s*([^<>\s{}"\';]+)\s*<', line)
        for sc in stray_chars:
            # If not inside a <Text> ... </Text> on this line:
            if '<Text' not in line and '</Text>' not in line and '<TextInput' not in line and 'Text>' not in line:
                print(f"[STRAY_CHAR] {fpath}:{line_num} char='{sc}' -> {trimmed[:100]}")
