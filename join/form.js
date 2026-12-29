const form = document.querySelector('form'),
  statusLine = document.querySelector('output')
for (const [k, t] of Object.entries({
  bio: '个人简介与研究兴趣',
  education: '教育经历',
  experience: '工作和实习',
  honors: '奖励与荣誉',
  updates: '近期动态',
  links: '其他链接（名称 | 网址）',
  publications: '代表作（标题 | 作者 | 年份 | 期刊或会议 | 链接）',
}))
  form
    .querySelector('section:last-of-type')
    .insertAdjacentHTML(
      'beforeend',
      `<label class="wide">${t}<textarea name="${k}" placeholder="每条占一行，选填"></textarea></label>`,
    )
form.onsubmit = async (e) => {
  e.preventDefault()
  try {
    const m = Object.fromEntries(new FormData(form)),
      file = document.querySelector('#picture').files[0],
      zip = new JSZip()
    if (file) {
      if (!/\.(jpe?g|png|webp)$/i.test(file.name) || file.size > 10 * 1024 * 1024)
        throw Error('照片需要为 10 MB 以内的 JPG、PNG 或 WebP')
      m.photo = 'images/photo.' + file.name.split('.').pop()
      zip.file(m.photo, file)
    }
    zip.file('member.json', JSON.stringify(m, null, 2))
    const a = document.createElement('a')
    a.href = URL.createObjectURL(await zip.generateAsync({ type: 'blob' }))
    a.download = m.name + '-成员资料.zip'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 60000)
    statusLine.textContent = '资料包已生成，请把下载的 ZIP 交给负责人。'
  } catch (err) {
    statusLine.textContent = err.message
  }
}
