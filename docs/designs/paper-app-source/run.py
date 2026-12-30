import os,sys
if os.environ.get('PYTHONHASHSEED')!='0':os.environ['PYTHONHASHSEED']='0';os.execv(sys.executable,[sys.executable]+sys.argv)
import sys;sys.path.insert(0,'.')
from core import *
import core,glob
for f in sorted(glob.glob('b[0-9]*.py')):exec(open(f).read())
N=None
layout([('draw','Canvas and tools',['Main','SizePanel','SaveFailed',N,'Selection','Perspective','Symmetry',N,'FullScreen','InWriter','ToolOptions']),
('gallery','Gallery and search',['Gallery','GalleryTag','GallerySelect',N,'GalleryDeleted','Tags','SearchTools',N,'SearchOpen','SearchResults','SearchLook',N,'SearchClose']),
('start','Starting and paper',['FirstOpen','BlankCanvas','SquiggleDone',N,'WarmUp','NewCanvas','Templates',N,'PaperSwitch','PaperZoom','PaperPref']),
('brushes','Brushes and colour',['Brushes','BrushEditor','BrushTexture',N,'BrushPen','BrushVariation','Colour','ColourSliders','ColourHarmony','ColourPalettes',N,'PaletteLibrary','SavePalette']),
('layers','Layers and elements',['Layers','LayersDrag','LayersSeveral',N,'SaveElement','Elements','ElementsLibrary',N,'Adjust',N,'ExportLayers','Export','ExportFailed',N,'PhoneLayers','PhoneLayerMenu','PhoneSaveElement']),
('pictures','Trace and annotate',['AddPicture','Trace',N,'Annotate','AnnotateHand']),
('stack','Flipbook, 3D stack (later)',['Flipbook',N,'Stack','StackTilt','StackCut',N,'StackExport']),
('focus','Focus',['FocusStart','FocusOn','FocusEnd']),
('buttons','Buttons and layouts',['Preferences','ToolLayout','MenuLayout','LayerMenuLayout',N,'Arrange','MoreMenu','Layouts',N,'PaintingLayout','MinimalLayout','LeftHand']),
('levels','Menu levels',['Levels','LevelsPhone',N,'MinimalMore','Sketching','SketchingMore',N,'PaintingMore','Diagrams','SketchingSize',N,'PaintingBrush','MinimalPen','MinimalPicked',N,'ShapeSettings',N,'TabletSketchingMore','TabletPaintingMore','TabletDiagrams',N,'PhoneMinimalMore','PhoneSketching','PhoneSketchingMore','PhonePainting','PhonePaintingMore','PhoneDiagrams','PhoneShapes','PhoneTools',N,'InWriterMinimal','InWriterMore']),
('details','Gallery details and bin',['GalleryList','QuickView','GalleryDetails',N,'ElementsList','ElementView',N,'Bin','BinEmpty','BinDays',N,'TabletList','TabletView',N,'TabletElementsList','TabletElementView','TabletListUpright',N,'TabletBin','TabletBinDays',N,'PhoneSide','PhoneList','PhoneDetails','PhoneView',N,'PhoneElementsList','PhoneElementDetails','PhoneElementView',N,'PhoneBin','PhoneBinDays']),
('tablet','Tablet',['Tablet','TabletGallery','TabletLayers',N,'TabletBrushes','TabletPalettes','TabletTrace',N,'TabletAnnotate','TabletAnnotateHand','TabletLayouts',N,'TabletFocus','TabletSearch','TabletBlank',N,'TabletElements','TabletStack','TabletFirst',N,'TabletPaper','TabletMore','TabletUpright',N,'TabletSizePanel','TabletMinimal','TabletMinimalPen',N,'TabletMinimalMore','TabletSaveFailed','TabletPref',N,'TabletButtons','TabletQuick','TabletLayerMenu',N,'TabletPen','TabletPrefUpright','TabletNew',N,'TabletBrushEditor','TabletExport','TabletLibrary',N,'TabletTemplates']),
('phone','Phone',['PhoneGallery','PhoneDraw','PhoneBrushes','PhoneScan','PhoneTimelapse','PhoneLayout',N,'PhoneLayouts','PhonePalettes','PhoneTrace','PhoneAnnotate','PhoneAnnotateHand','PhoneMore',N,'PhoneTags','PhoneFocus','PhoneSearch','PhoneFirst','PhoneBlank','PhoneElements',N,'PhonePaper','PhoneSizePanel','PhoneMinimal','PhoneSaveFailed','PhonePref','PhonePrefPaper',N,'PhonePrefPen'])])
