# Whitelisted combinations, not a Cartesian product. Each row specifies
# which modifiers make sense for a given head noun and context.
def families(root):
    for line in (root/'content/familias22.txt').read_text(encoding='utf8').splitlines():
        if not line or line.startswith('//'):
            continue
        key,head,spanish,de,es,items=line.split('|')
        entries=[]
        for item in items.split(';'):
            prefix,meaning=item.split(' ',1)
            noun=head[0]+prefix+head[1:]
            entries.append(noun+' '+spanish.replace('*',meaning))
        yield '|'.join([key,de,es,';'.join(entries)])
