
import GalleryTemplate from '@/components/ui/GalleryPageTemplate';
import { renderComicItem } from '@/components/ui/listItem';
import { COMIC_URI } from '@/constants/localURI';
import { ComicModel } from '@/model/MediaModel';
import * as MediaLibrary from 'expo-media-library';
import React, { useState } from 'react';
const PAGE_SIZE = 15;
export default function ComicScreen() {
  const [data, setData] = useState<ComicModel[]>([]);

  
  const [permissionResponse, requestPermission] = MediaLibrary.usePermissions();
 
  async function GetComic(ComicFolder:string) {
    if (permissionResponse?.status !== 'granted') {
      await requestPermission();
    }
    let allAlbums = await MediaLibrary.getAlbumsAsync();
    const result : ComicModel[] = [];

    allAlbums.forEach(album => {
      const cleanPath = album.title.replace(ComicFolder, '');
      const segments = cleanPath.split(/\s*\/\s*/);

      const comic = segments.slice(1);
  
      
      
    });
   
  }
  GetComic(COMIC_URI)
  return (

    <GalleryTemplate<ComicModel>
      data={data}
      searchFilter={(item, query) => item.name.toLowerCase().includes(query.toLowerCase())}
      renderListItem={({ item }) => (
        renderComicItem({ item })
      )}/>
    
  );
}
