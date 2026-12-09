/*****************************************************************************
 * Copyright (c) 2019, Nations Technologies Inc.
 *
 * All rights reserved.
 * ****************************************************************************
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions are met:
 *
 * - Redistributions of source code must retain the above copyright notice,
 * this list of conditions and the disclaimer below.
 *
 * Nations' name may not be used to endorse or promote products derived from
 * this software without specific prior written permission.
 *
 * DISCLAIMER: THIS SOFTWARE IS PROVIDED BY NATIONS "AS IS" AND ANY EXPRESS OR
 * IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF
 * MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NON-INFRINGEMENT ARE
 * DISCLAIMED. IN NO EVENT SHALL NATIONS BE LIABLE FOR ANY DIRECT, INDIRECT,
 * INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
 * LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA,
 * OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF
 * LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING
 * NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE,
 * EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
 * ****************************************************************************/

/**
 * @file hw_config.c
 * @author Nations
 * @version v1.0.1
 *
 * @copyright Copyright (c) 2019, Nations Technologies Inc. All rights reserved.
 */
/* Includes ------------------------------------------------------------------*/

#include "usb_lib.h"
#include "usb_prop.h"
#include "usb_desc.h"
#include "hw_config.h"
#include "usb_pwr.h"

#include "log.h"
#include "modem_handler.h"
#include "SlcanBridge.h"

#include <stdlib.h>
#include <stdio.h>
#include <string.h>

/* Private typedef -----------------------------------------------------------*/
/* Private define ------------------------------------------------------------*/
/* Private macro -------------------------------------------------------------*/
/* Private variables ---------------------------------------------------------*/
ErrorStatus HSEStartUpStatus;
USART_InitType USART_InitStructure;
EXTI_InitType EXTI_InitStructure;
uint8_t  USART_Rx_Buffer [USART_RX_DATA_SIZE]; 
uint32_t USART_Rx_ptr_in = 0;
uint32_t USART_Rx_ptr_out = 0;
uint32_t USART_Rx_length  = 0;
uint8_t  USB_Tx_State = 0;

/* Extern variables ----------------------------------------------------------*/
extern LINE_CODING linecoding;

/* Private function prototypes -----------------------------------------------*/
/* Private functions ---------------------------------------------------------*/
/*******************************************************************************
* Function Name  : Set_System
* Description    : Configures Main system clocks & power
* Input          : None.
* Return         : None.
*******************************************************************************/
void Set_System(void)
{
    EXTI_InitType EXTI_InitStructure;

    /* Configure the EXTI line 18 connected internally to the USB IP */
    EXTI_ClrITPendBit(EXTI_LINE18);
    EXTI_InitStructure.EXTI_Line = EXTI_LINE18; 
    EXTI_InitStructure.EXTI_Mode    = EXTI_Mode_Interrupt;
    EXTI_InitStructure.EXTI_Trigger = EXTI_Trigger_Rising;
    EXTI_InitStructure.EXTI_LineCmd = ENABLE;
    EXTI_InitPeripheral(&EXTI_InitStructure);

}

/*******************************************************************************
* Function Name  : Set_USBClock
* Description    : Configures USB Clock input (48MHz)
* Input          : None.
* Return         : None.
*******************************************************************************/
void Set_USBClock(void)
{
    /* Select USBCLK source */
    RCC_ConfigUsbClk(RCC_USBCLK_SRC_PLLCLK_DIV1);   // RCC_USBCLK_SRC_PLLCLK_DIV1
    /* Enable the USB clock */
    RCC_EnableAPB1PeriphClk(RCC_APB1_PERIPH_USB, ENABLE);
}

/*******************************************************************************
* Function Name  : Enter_LowPowerMode
* Description    : Power-off system clocks and power while entering suspend mode
* Input          : None.
* Return         : None.
*******************************************************************************/
void Enter_LowPowerMode(void)
{
    /* Set the device state to suspend */
    bDeviceState = SUSPENDED;
}

/*******************************************************************************
* Function Name  : Leave_LowPowerMode
* Description    : Restores system clocks and power while exiting suspend mode
* Input          : None.
* Return         : None.
*******************************************************************************/
void Leave_LowPowerMode(void)
{
    USB_DeviceMess *pInfo = &Device_Info;

    /* Set the device state to the correct state */
    if (pInfo->CurrentConfiguration != 0)
    {
        /* Device configured */
        bDeviceState = CONFIGURED;
    }
    else
    {
        bDeviceState = ATTACHED;
    }
}

/**
  * @brief  Configures USART1 port.
  * @param  USART_InitStruct: pointer to a USART_InitType structure that
  *   contains the configuration information for the specified USART peripheral.
  * @retval None
  */
void USART_COM_Init(USART_InitType* USART_InitStruct)
{
    /*GPIO_InitType GPIO_InitStructure;
    NVIC_InitType NVIC_InitStructure;

    // Enable GPIO clock
    RCC_EnableAPB2PeriphClk(RCC_APB2_PERIPH_GPIOA | RCC_APB2_PERIPH_AFIO, ENABLE);
    // Enable USART1 Clock
    RCC_EnableAPB2PeriphClk(RCC_APB2_PERIPH_USART1, ENABLE);

    // Configure USART1 Tx as alternate function push-pull
    GPIO_InitStructure.Pin = GPIO_PIN_9;
    GPIO_InitStructure.GPIO_Mode = GPIO_Mode_AF_PP;
    GPIO_InitStructure.GPIO_Speed = GPIO_Speed_50MHz;
    GPIO_InitPeripheral(GPIOA, &GPIO_InitStructure);


    // Configure USART1 Rx as input floating
    GPIO_InitStructure.Pin = GPIO_PIN_10;
    GPIO_InitStructure.GPIO_Mode = GPIO_Mode_IN_FLOATING;
    GPIO_InitPeripheral(GPIOA, &GPIO_InitStructure);

    // Enable the USARTy Interrupt
    NVIC_InitStructure.NVIC_IRQChannel            = USART1_IRQn;
    NVIC_InitStructure.NVIC_IRQChannelPreemptionPriority = 1;
    NVIC_InitStructure.NVIC_IRQChannelSubPriority = 0;
    NVIC_InitStructure.NVIC_IRQChannelCmd         = ENABLE;
    NVIC_Init(&NVIC_InitStructure);
        
    // USART1 configuration
    USART_Init(USART1, USART_InitStruct);

    // Enable the USART1 Receive interrupt
    USART_ConfigInt(USART1, USART_INT_RXDNE, ENABLE);

    // Enable USART1
    USART_Enable(USART1, ENABLE);*/
}

/*******************************************************************************
* Function Name  : USB_Interrupts_Config
* Description    : Configures the USB interrupts
* Input          : None.
* Return         : None.
*******************************************************************************/
void USB_Interrupts_Config(void)
{
    NVIC_InitType NVIC_InitStructure;

    /* 2 bit for pre-emption priority, 2 bits for subpriority */
    NVIC_PriorityGroupConfig(NVIC_PriorityGroup_2);

    /* Enable the USB interrupt */
    NVIC_InitStructure.NVIC_IRQChannel                   = USB_LP_CAN1_RX0_IRQn;
    NVIC_InitStructure.NVIC_IRQChannelPreemptionPriority = 1;
    NVIC_InitStructure.NVIC_IRQChannelSubPriority        = 0;
    NVIC_InitStructure.NVIC_IRQChannelCmd                = ENABLE;
    NVIC_Init(&NVIC_InitStructure);

    /* Enable the USB Wake-up interrupt */
    NVIC_InitStructure.NVIC_IRQChannel                   = USBWakeUp_IRQn;
    NVIC_InitStructure.NVIC_IRQChannelPreemptionPriority = 0;
    NVIC_InitStructure.NVIC_IRQChannelCmd                = ENABLE;
    NVIC_Init(&NVIC_InitStructure);
}

/*******************************************************************************
* Function Name  :  USART_Config_Default.
* Description    :  configure the EVAL_COM1 with default values.
* Input          :  None.
* Return         :  None.
*******************************************************************************/
void USART_Config_Default(void)
{
    /* USART1 default configuration */
    /* USART1 configured as follow:
        - BaudRate = 115200 baud  
        - Word Length = 8 Bits
        - One Stop Bit
        - Parity Odd
        - Hardware flow control disabled
        - Receive and transmit enabled
    */
    /*
    USART_InitStructure.BaudRate = 115200;
    USART_InitStructure.WordLength          = USART_WL_8B;
    USART_InitStructure.StopBits            = USART_STPB_1;
    USART_InitStructure.Parity              = USART_PE_NO;
    USART_InitStructure.HardwareFlowControl = USART_HFCTRL_NONE;
    USART_InitStructure.Mode                = USART_MODE_RX | USART_MODE_TX;

    // Configure and enable the USART1
    USART_COM_Init(&USART_InitStructure);*/
}

/*******************************************************************************
* Function Name  :  USART_Config.
* Description    :  Configure the EVAL_COM1 according to the line coding structure.
* Input          :  None.
* Return         :  Configuration status
                    TRUE : configuration done with success
                    FALSE : configuration aborted.
*******************************************************************************/
bool USART_Config(void)
{
    /* set the Stop bit*/
    switch (linecoding.format)
    {
        case 0:
          USART_InitStructure.StopBits = USART_STPB_1;
          break;
        case 1:
          USART_InitStructure.StopBits = USART_STPB_1_5;
          break;
        case 2:
          USART_InitStructure.StopBits = USART_STPB_2;
          break;
        default :
        {
          USART_Config_Default();
          return (false);
        }
    }

    /* set the parity bit*/
    switch (linecoding.paritytype)
    {
        case 0:
          USART_InitStructure.Parity = USART_PE_NO;
          break;
        case 1:
          USART_InitStructure.Parity = USART_PE_EVEN;
          break;
        case 2:
          USART_InitStructure.Parity = USART_PE_ODD;
          break;
        default :
        {
          USART_Config_Default();
          return (false);
        }
    }

    /*set the data type : only 8bits and 9bits is supported */
    switch (linecoding.datatype)
    {
        case 0x07:
          /* With this configuration a parity (Even or Odd) should be set */
          USART_InitStructure.WordLength = USART_WL_8B;
          break;
        case 0x08:
          if (USART_InitStructure.Parity == USART_PE_NO)
          {
            USART_InitStructure.WordLength = USART_WL_8B;
          }
          else 
          {
            USART_InitStructure.WordLength = USART_WL_9B;
          }
          break;
        default :
        {
          USART_Config_Default();
          return (false);
        }
    }

    USART_InitStructure.BaudRate = linecoding.bitrate;
    USART_InitStructure.HardwareFlowControl = USART_HFCTRL_NONE;
    USART_InitStructure.Mode = USART_MODE_RX | USART_MODE_TX;

    /* Configure and enable the USART */
    USART_COM_Init(&USART_InitStructure);

    return (true);
}

/*******************************************************************************
* Function Name  : USB_To_USART_Send_Data.
* Description    : send the received data from USB to the UART 0.
* Input          : data_buffer: data address.
                   Nb_bytes: number of bytes to send.
* Return         : none.
*******************************************************************************/
/* Process a complete line received from USB (null-terminated, no \r\n) */
static void usb_process_line(char* line)
{
    if (slcan_process_line(line)) return;
    /* S <phone> <message body>  — emulate incoming SMS */
    if ((line[0] == 's' || line[0] == 'S') && line[1] == ' ') {
        char* phone = line + 2;
        char* msg   = strchr(phone, ' ');
        if (msg) {
            *msg++ = '\0';
            log_info("[USB SMS] phone="); log_info(phone);
            log_info(" msg=");            log_info(msg);
            log_info("\r\n");
            sms_emulate(phone, msg);
        } else {
            log_info("[USB SMS] usage: S <phone> <message>\r\n");
        }
        return;
    }

    /* master — print the 8-digit master PIN stored next to the serial.
       The same code is on the case label; USB is just a way to read it back. */
    if (!strcmp(line, "master") || !strcmp(line, "puk")) { usb_print_puk(); return; }

    /* set <name> <value>[,<name2> <value2>...]  — change modem settings.
       `set master 12345678` programs the master PIN once, while the field
       is still blank. admin / phone1-4 / setpin in this line also need
       the master PIN and a space in front of the commands, the same way
       a PIN prefixes an SMS. Other settings stay available on physical
       USB without it. */
    if (!strncmp(line, "set ", 4)) {
        usb_set_config_line(line + 4);
        log_info("[USB SET] queued\r\n");
        return;
    }

    /* status / config  — dump live state / persisted settings as
       "key=value\r\n" lines for a PC tool (see modem_handler.h). */
    if (!strcmp(line, "status")) { usb_print_status(); return; }
    if (!strcmp(line, "config")) { usb_print_config(); return; }

    /* U <ussd>  — send USSD request, see reply in log */
    if ((line[0] == 'u' || line[0] == 'U') && line[1] == ' ') {
        modem.sendUssd(line + 2);
        log_at("[USSD] sending: "); log_at(line + 2); log_at("\r\n");
        return;
    }

    if (!line[0]) return;

    /* Single-char commands */
    char b = line[0];
    if (b == 'r' || b == 'R') { NVIC_SystemReset(); return; }
    if (b == 'b' || b == 'B') { bridgeMode = 1; log_info("\r\n[Bridge ON]  type +++ to exit\r\n"); return; }
    if (b == 'g' || b == 'G') { logTypeMess = LOG_TYPE_GSM; log_info("\r\n[Log: GSM]\r\n"); return; }
    if (b == 'a' || b == 'A') { logTypeMess = LOG_TYPE_ALL; log_info("\r\n[Log: ALL]\r\n"); return; }
    if (b == 'l' || b == 'L') { logTypeMess = LOG_TYPE_AT;  log_info("\r\n[Log: AT]\r\n");  return; }
}

void USB_To_USART_Send_Data(uint8_t* data_buffer, uint8_t Nb_bytes)
{
    static uint8_t plusCount = 0;
    static char    lineBuf[192];
    static uint8_t lineLen = 0;

    for (uint32_t i = 0; i < Nb_bytes; i++)
    {
        uint8_t b = *(data_buffer + i);

        /* ── Bridge mode: forward every byte straight to modem ── */
        if (bridgeMode)
        {
            if (b == '+') {
                plusCount++;
                if (plusCount >= 3) {
                    bridgeMode = 0;
                    plusCount  = 0;
                    log_info("\r\n[Bridge OFF]\r\n");
                    return;
                }
            } else {
                plusCount = 0;
            }
            /* Echo typed character back to terminal */
            if (b == '\r' || b == '\n') {
                USART_To_USB_Send_Data('\r');
                USART_To_USB_Send_Data('\n');
            } else {
                USART_To_USB_Send_Data(b);
            }
            if (bridgeTxLen < BRIDGE_TX_MAX && b != 0x00) /* skip null bytes from UTF-16 terminals */
                bridgeTxBuf[bridgeTxLen++] = b;
            continue;
        }

        plusCount = 0;

        if (b == '\r' || b == '\n') {
            lineBuf[lineLen] = '\0';
            usb_process_line(lineBuf);
            lineLen = 0;
        } else {
            if (lineLen < (uint8_t)(sizeof(lineBuf) - 1))
                lineBuf[lineLen++] = (char)b;
        }
    }
}

/*******************************************************************************
* Function Name  : Handle_USBAsynchXfer.
* Description    : send data to USB.
* Input          : None.
* Return         : none.
*******************************************************************************/
void Handle_USBAsynchXfer (void)
{
    uint16_t USB_Tx_ptr;
    uint16_t USB_Tx_length;

    if(USB_Tx_State != 1)
    {
        if (USART_Rx_ptr_out == USART_RX_DATA_SIZE)
        {
            USART_Rx_ptr_out = 0;
        }

        if(USART_Rx_ptr_out == USART_Rx_ptr_in) 
        {
            USB_Tx_State = 0; 
            return;
        }

        if(USART_Rx_ptr_out > USART_Rx_ptr_in) /* rollback */
        { 
            USART_Rx_length = USART_RX_DATA_SIZE - USART_Rx_ptr_out;
        }
        else 
        {
            USART_Rx_length = USART_Rx_ptr_in - USART_Rx_ptr_out;
        }
        
        if (USART_Rx_length > VIRTUAL_COM_PORT_DATA_SIZE)
        {
            USB_Tx_ptr = USART_Rx_ptr_out;
            USB_Tx_length = VIRTUAL_COM_PORT_DATA_SIZE;

            USART_Rx_ptr_out += VIRTUAL_COM_PORT_DATA_SIZE;   
            USART_Rx_length -= VIRTUAL_COM_PORT_DATA_SIZE;    
        }
        else
        {
            USB_Tx_ptr = USART_Rx_ptr_out;
            USB_Tx_length = USART_Rx_length;

            USART_Rx_ptr_out += USART_Rx_length;
            USART_Rx_length = 0;
        }
        USB_Tx_State = 1; 
        USB_CopyUserToPMABuf(&USART_Rx_Buffer[USB_Tx_ptr], ENDP1_TXADDR, USB_Tx_length);
        USB_SetEpTxCnt(ENDP1, USB_Tx_length);
        USB_SetEpTxValid(ENDP1); 
    }
}
/*******************************************************************************
* Function Name  : UART_To_USB_Send_Data.
* Description    : send the received data from UART 0 to USB.
* Input          : None.
* Return         : none.
*******************************************************************************/
/* Bytes free in USART_Rx_Buffer right now — i.e. how much more can be
   queued before the writer (this function, called from contexts as varied
   as the CAN RX interrupt via SlcanBridge, and the plain AT/log output
   path) would start catching up to and overwriting bytes Handle_USBAsynchXfer()
   hasn't sent yet. One slot is always kept empty so ptr_in reaching
   ptr_out unambiguously means "empty", not "full" (classic ring-buffer
   trick) — see USB_Tx_Buffer_FreeSpace()'s only caller, SlcanBridge::
   usbSend(), for why this matters: the old USART_To_USB_Send_Data() below
   only guarded against running past the *array's own* bounds, never
   against lapping the reader, so a CAN RX burst faster than the ~1ms USB
   flush could drain (see Handle_USBAsynchXfer(), VCOMPORT_IN_FRAME_INTERVAL
   in usb_endp.c) silently overwrote not-yet-sent frames mid-buffer —
   exactly the "same fragment retried, different garbage CRC every time"
   symptom CAN Tool reported flashing through the SLCAN bridge 2026-09-02,
   not a real bus/protocol error at all. */
uint32_t USB_Tx_Buffer_FreeSpace(void)
{
    uint32_t used = (USART_Rx_ptr_in >= USART_Rx_ptr_out)
        ? (USART_Rx_ptr_in - USART_Rx_ptr_out)
        : (USART_RX_DATA_SIZE - USART_Rx_ptr_out + USART_Rx_ptr_in);
    return (USART_RX_DATA_SIZE - 1) - used;
}

void USART_To_USB_Send_Data(char byte)
{
    /* USB output is always enabled */

    /* Full (one slot short, see USB_Tx_Buffer_FreeSpace() above) — drop
       this byte rather than overwrite a not-yet-sent one. A dropped byte
       still garbles whatever line it belonged to, but it can no longer
       corrupt a *different*, already-complete line sitting further along
       in the buffer; callers that need whole-line atomicity (SlcanBridge::
       usbSend()) check free space themselves before writing anything. */
    if (USB_Tx_Buffer_FreeSpace() == 0) return;

    if (linecoding.datatype == 7)
    {
        USART_Rx_Buffer[USART_Rx_ptr_in] = byte & 0x7F;
    }
    else if (linecoding.datatype == 8)
    {
        USART_Rx_Buffer[USART_Rx_ptr_in] = byte;
    }

    USART_Rx_ptr_in++;

    /* To avoid buffer overflow */
    if(USART_Rx_ptr_in == USART_RX_DATA_SIZE)
    {
        USART_Rx_ptr_in = 0;
    }
}

