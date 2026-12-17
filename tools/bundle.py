"""封装离线游戏和课堂使用指南。"""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

target = Path('化学奇航-课堂包.zip')
files = ('化学奇航.html', '课堂使用指南.html')
with ZipFile(target, 'w', compression=ZIP_DEFLATED, compresslevel=7) as package:
    for name in files:
        package.write(name)
with ZipFile(target) as package:
    assert package.testzip() is None
    assert all(package.read(n) == Path(n).read_bytes() for n in files)
print(target, target.stat().st_size, 'bytes')
