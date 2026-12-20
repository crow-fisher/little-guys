from pypdf import Transformation
import pypdf

coverReader = pypdf.PdfReader("./in/cover.pdf")
index1Reader = pypdf.PdfReader("./in/index1.pdf")
index2Reader = pypdf.PdfReader("./in/index2.pdf")
sheetsReader = pypdf.PdfReader("./in/sheets.pdf")
backReader = pypdf.PdfReader("./in/back.pdf")

outWriter = pypdf.PdfWriter()

coverPage = coverReader.pages[0]
outWriter.add_page(coverPage)


index1Page = index1Reader.pages[0]
outWriter.add_page(index1Page)
index2Page = index2Reader.pages[0]
outWriter.add_page(index2Page)

numPages = len(sheetsReader.pages)

for i in range(min(300, numPages)):
# for i in range(4, 7):
    print("On page ", i)
    page = sheetsReader.pages[i]
    scale = 1.43; 
    page.add_transformation(Transformation().scale(sx=scale, sy=scale))
    page.add_transformation(Transformation().translate(
                    -101, 
                    -271 + (i % 2) * 6
                ))

    # nb = page.mediabox.top * 0.07 - (i % 2) * 11 - 15
    # nb = page.mediabox.top * 0.07 - (i % 2) * 0 - 15
    # page.mediabox.lower_left = (
    #     page.mediabox.left,
    #     nb
    # )

    outWriter.add_page(page)


backPage = backReader.pages[0]
outWriter.add_page(backPage)
outWriter.write("./out/out.pdf")